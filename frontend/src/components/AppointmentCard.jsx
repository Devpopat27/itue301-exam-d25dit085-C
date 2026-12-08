import { initials } from '../utils';

// Presentational component: only shows data from props, no API calls here

// Colour-map object: status -> badge colours
const STATUS_COLORS = {
  booked: { color: '#2563eb', bg: '#dbeafe' }, // blue
  'checked-in': { color: '#0d9488', bg: '#ccfbf1' }, // teal
  'in-consultation': { color: '#ea580c', bg: '#ffedd5' }, // orange
  completed: { color: '#16a34a', bg: '#dcfce7' }, // green
  cancelled: { color: '#6b7280', bg: '#f3f4f6' }, // grey
};

// "2026-12-20T00:00:00.000Z" -> "20/12/2026"
function formatDate(value) {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function AppointmentCard({ appointmentNo, doctorName, specialization, date, timeSlot, visitType, status, fee, onCancel }) {
  const colors = STATUS_COLORS[status];

  return (
    <div className="card-box appt-card" style={{ '--status': colors.color }}>
      <div className="appt-top">
        <span className="appt-no">#{appointmentNo}</span>
        <span className="badge" style={{ color: colors.color, backgroundColor: colors.bg }}>
          <span className="badge-dot" />
          {status}
        </span>
      </div>

      <div className="appt-doctor">
        <div className="avatar">{initials(doctorName)}</div>
        <div>
          <div className="appt-doc-name">{doctorName}</div>
          <div className="doc-spec">{specialization || "Consulting doctor"}</div>
        </div>
      </div>

      <div className="appt-info">
        <div>
          <div className="info-label">Date</div>
          <div className="info-value">📅 {formatDate(date)}</div>
        </div>
        <div>
          <div className="info-label">Time slot</div>
          <div className="info-value">🕘 {timeSlot}</div>
        </div>
        <div>
          <div className="info-label">Visit type</div>
          <div className="info-value">
            {visitType === 'video' ? '💻' : '🏥'} {visitType}
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
          </div>
        </div>
      </div>

      <div className="appt-bottom">
        <div className="appt-fee">
          <small>Fee</small>₹{fee}
        </div>
        {status === 'booked' && (
          <button className="btn btn-danger-soft" onClick={() => onCancel(appointmentNo)}>
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
