// Lazy-loaded page: its code is in a separate JS chunk, downloaded only when /doctor opens
export default function DoctorPanel() {
  return (
    <div className="page">
      <h2>Doctor Panel</h2>
      <div className="placeholder">
        <p>Appointment status update (placeholder)</p>
        <p>booked → checked-in → in-consultation → completed</p>
        <p>Use PATCH /api/v1/appointments/:id/status to move an appointment to its next status.</p>
      </div>
    </div>
  );
}
