import { useAuth } from '../context/AuthContext';

const FLOW = [
  { label: 'booked', color: '#2563eb', bg: '#dbeafe' },
  { label: 'checked-in', color: '#0d9488', bg: '#ccfbf1' },
  { label: 'in-consultation', color: '#ea580c', bg: '#ffedd5' },
  { label: 'completed', color: '#16a34a', bg: '#dcfce7' },
];

// Lazy-loaded page: its code is in a separate JS chunk, downloaded only when /doctor opens
export default function DoctorPanel() {
  const { user } = useAuth();

  return (
    <div className="page">
      <div className="doctor-hero">
        <h1>Doctor Panel</h1>
        <p>Welcome, {user?.name}. Manage today's consultations from here.</p>
      </div>

      <div className="placeholder">
        <h3>🩺 Appointment status update</h3>
        <p>Move each appointment forward one step at a time. Going back or skipping a step is not allowed.</p>
        <div className="flow">
          {FLOW.map((s, i) => (
            <span key={s.label} style={{ display: 'contents' }}>
              <span className="badge" style={{ color: s.color, backgroundColor: s.bg }}>
                <span className="badge-dot" />
                {s.label}
              </span>
              {i < FLOW.length - 1 && <span className="flow-arrow">→</span>}
            </span>
          ))}
        </div>
        <p>
          Placeholder: status updates use <code>PATCH /api/v1/appointments/:id/status</code>
        </p>
      </div>
    </div>
  );
}
