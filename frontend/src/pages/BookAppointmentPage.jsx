import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  // Controlled inputs
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Load doctor list once (public endpoint)
  useEffect(() => {
    fetch(`${API_URL}/doctors`)
      .then((res) => res.json())
      .then((data) => setDoctors(data.data || []))
      .catch(() => setError('Could not load doctors'));
  }, []);

  // DERIVED value: computed during render, NOT stored in state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setResult('');
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message); // e.g. 409 slot already booked
      setResult(`Booked! Appointment No: ${data.data.appointmentNo}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="page form-page">
      <h2>Book Appointment</h2>
      <form onSubmit={handleSubmit}>
        <label>Doctor</label>
        <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
          <option value="">-- Select doctor --</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id} disabled={!d.isAvailable}>
              {d.name} ({d.specialization}) - ₹{d.consultationFee}
              {!d.isAvailable && ' - Unavailable'}
            </option>
          ))}
        </select>

        <label>Date</label>
        <input type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />

        <label>Time Slot</label>
        <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
          {TIME_SLOTS.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>

        <label>Visit Type</label>
        <select value={visitType} onChange={(e) => setVisitType(e.target.value)}>
          <option value="in-person">In-person</option>
          <option value="video">Video (20% off)</option>
        </select>

        <p className="fee">Payable fee: ₹{payableFee}</p>
        <button type="submit" disabled={loading}>
          {loading ? 'Booking...' : 'Book'}
        </button>
      </form>
      {result && <p className="success">{result}</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
