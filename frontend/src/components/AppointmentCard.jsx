// Presentational component: only shows data from props, no API calls here

// Colour-map object: status -> badge colour
const STATUS_COLORS = {
  booked: '#2563eb', // blue
  'checked-in': '#0d9488', // teal
  'in-consultation': '#ea580c', // orange
  completed: '#16a34a', // green
  cancelled: '#6b7280', // grey
};

// "2026-12-20T00:00:00.000Z" -> "20/12/2026"
function formatDate(value) {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  return (
    <div className="card">
      <div className="card-header">
        <strong>{appointmentNo}</strong>
        <span className="badge" style={{ backgroundColor: STATUS_COLORS[status] }}>
          {status}
        </span>
      </div>
      <p>Doctor: {doctorName}</p>
      <p>
        Date: {formatDate(date)} | Slot: {timeSlot}
      </p>
      <p>
        Visit: {visitType} {visitType === 'video' && <span className="video-tag">VIDEO</span>}
      </p>
      <p>Fee: ₹{fee}</p>
      {status === 'booked' && (
        <button className="cancel-btn" onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}
