require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

require('./listeners/reminderListener'); // register event listener once

const app = express();

app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json());
// Express 5 leaves req.body undefined when no body is sent -> default to {}
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});
app.use(requestLogger); // global

app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/doctors', require('./routes/doctorRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));

app.use(notFound);      // unknown routes
app.use(errorHandler);  // must be last

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`MediSlot API running on port ${PORT}`)))
  .catch((err) => {
    console.error('DB connection failed:', err.message);
    process.exit(1);
  });
