# MediSlot – Clinic Appointment Booking System

ITUE301 Open-Book Practical, **Set B** | Roll No: **D25DIT085** | Batch: **C**

Stack: React (Vite) + Express.js + MongoDB (Mongoose) + JWT + bcrypt + node-cache + Node.js EventEmitter

```
/backend   Express REST API  (config, models, middleware, controllers, routes, cache, events, listeners)
/frontend  React + Vite app   (components, pages, context)
```

## 1. MongoDB setup
- Local MongoDB Community Server running on `mongodb://127.0.0.1:27017` (database: `medislot`).
- Collections: `users`, `doctors`, `appointments`.
- Seed data (3 doctors, one with `isAvailable: false`, plus a doctor login and a patient login):
  ```bash
  cd backend
  npm run seed
  ```
  Logins created by the seed: doctor `doctor@medislot.com / doctor123`, patient `patient@medislot.com / patient123`.
  (Register always creates a `patient`; a doctor login is created by setting `role: 'doctor'` directly in the DB.)

## 2. Run the backend
```bash
cd backend
cp .env.example .env      # then fill MONGO_URI, JWT_SECRET, PORT
npm install
npm start                 # = node server.js  -> http://localhost:5000
```

## 3. Run the frontend
```bash
cd frontend
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev               # http://localhost:5173
```

## 4. API endpoints (`/api/v1`)
| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | /auth/register | Public | Register patient (bcrypt hash, role always `patient`) |
| POST | /auth/login | Public | Returns JWT `{ id, role }`, expires in 1h |
| GET | /doctors | Public | List doctors (node-cache, 60s, `X-Cache` header) |
| PATCH | /doctors/:id | Doctor | Toggle `isAvailable`, clears cache |
| POST | /appointments | Patient | Book appointment |
| GET | /appointments/my | Patient | Own appointments, newest first |
| PATCH | /appointments/:id/cancel | Owner | Cancel (only if `booked`), 403 if not owner |
| PATCH | /appointments/:id/status | Doctor | Move to next status (forward only) |

Middleware (`backend/middleware`): `requestLogger` (global), `authGuard`, `authorize(...roles)`, `validateAppointment`, `notFound` (404), `errorHandler` (last; ValidationError→400, 11000→409, CastError→400).

### Richardson Maturity Model: **Level 2**
The API exposes separate resources (`/doctors`, `/appointments/:id`) and uses the correct HTTP verbs (GET, POST, PATCH) with correct status codes (200, 201, 400, 401, 403, 404, 409).
It is not Level 3 because responses do not contain hypermedia links (HATEOAS) to the next possible actions.

## 5. Task 2: Bundle size (lazy loading DoctorPanel)
| Build | Main JS bundle (`index-*.js`) | DoctorPanel chunk |
|---|---|---|
| Before (normal `import`) | 266.73 kB (gzip 84.62 kB) | – (inside main bundle) |
| After (`React.lazy` + `Suspense`) | 268.22 kB (gzip 85.24 kB) | `DoctorPanel-*.js` 0.50 kB (gzip 0.29 kB) |

**Analysis:** DoctorPanel is now a separate chunk that downloads only when a doctor opens `/doctor` (see the Network tab screenshot). In this app the main bundle is about 1.5 kB *larger*, because DoctorPanel itself is tiny (0.5 kB) and `React.lazy` adds a small dynamic-import helper to the main bundle. Lazy loading pays off for larger, role-specific pages: patients would never download the doctor tools.

## 6. Task 5: Cache timing (`GET /api/v1/doctors`)
| Request | X-Cache | Response time |
|---|---|---|
| 1 | MISS | 2.9 ms |
| 2 | MISS | 3.3 ms |
| 3 | MISS | 26.0 ms |
| **Average MISS** | | **10.7 ms** |
| 1 | HIT | 1.3 ms |
| 2 | HIT | 1.4 ms |
| 3 | HIT | 1.6 ms |
| **Average HIT** | | **1.4 ms** |

*(MISS forced by `PATCH /doctors/:id`, which deletes the `doctors:all` cache key.)*

**Interpretation:** A HIT is served from memory without a MongoDB query, so it is about 7× faster on average and much more consistent than a MISS.

## 7. Task 5: Event-driven reminder
`events/appointmentEvents.js` exports one shared `EventEmitter` instance. After an appointment is saved, `POST /appointments` emits `appointment-booked` and immediately returns **201**. `listeners/reminderListener.js` simulates a 2-second SMS. Sample console output:
```
[REMINDER] start 2026-12-08T07:55:38.815Z -> MS1796716538806403
[POST] [/api/v1/appointments] [201] [17 ms]
...
[REMINDER] done 2026-12-08T07:55:40.821Z -> SMS sent for MS1796716538806403 with Dr. Asha Mehta on 2026-12-22 at 09:00
```
The POST is logged (17 ms) **before** `[REMINDER] done` (2 s later), which proves the response does not wait for the reminder.

## 8. Scaling analysis (3 instances behind a load balancer)
1. **node-cache** is in-process memory: each instance has its own copy, so a `PATCH /doctors` on instance A clears only A's cache, and B and C keep serving stale doctors for up to 60 s. **Replace it with Redis**, a shared cache that every instance reads and invalidates.
2. **The in-process EventEmitter** only reaches listeners in the same process, and a crash loses pending reminders. **Replace it with a message queue** (RabbitMQ / BullMQ on Redis / Kafka) and run the worker separately.
3. **The slot-clash check** (`findOne`, then `create`) is a race condition: two instances can both see the slot as free and both insert. **Add a unique partial index** on `{ doctorId, date, timeSlot }` where `status ≠ cancelled`, so MongoDB itself rejects the second insert with 11000, which becomes 409.
4. Instances must stay **stateless**. JWT already helps, because any instance can verify the token with no server session. All shared state (cache, queue, DB) must live outside the Node processes.
