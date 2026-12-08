import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';
import { initials } from '../utils';

const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  // Controlled inputs: every selection lives in state, the UI just shows the state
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
    if (!doctorId) return setError('Please select a doctor');
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message); // e.g. 409 slot already booked
      setResult(data.data.appointmentNo);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book an appointment</h1>
          <p className="page-subtitle">Choose a doctor, pick a slot and confirm in one click.</p>
        </div>
      </div>

      <form className="book-grid" onSubmit={handleSubmit}>
        <div className="card-box book-form">
          <div className="field">
            <span className="section-label">1. Select doctor</span>
            <div className="doctor-grid">
              {doctors.map((d) => (
                <button
                  type="button"
                  key={d._id}
                  disabled={!d.isAvailable}
                  className={`doctor-option ${doctorId === d._id ? 'selected' : ''}`}
                  onClick={() => setDoctorId(d._id)}
                >
                  <div className="avatar">{initials(d.name)}</div>
                  <div>
                    <div className="doc-name">{d.name}</div>
                    <div className="doc-spec">{d.specialization}</div>
                    {d.isAvailable ? (
                      <div className="doc-fee">₹{d.consultationFee}</div>
                    ) : (
                      <div className="unavailable-tag">● Unavailable</div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="section-label" htmlFor="date">2. Select date</label>
            <input id="date" className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>

          <div className="field">
            <span className="section-label">3. Select time slot</span>
            <div className="slot-grid">
              {TIME_SLOTS.map((s) => (
                <button type="button" key={s} className={`chip ${timeSlot === s ? 'selected' : ''}`} onClick={() => setTimeSlot(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="section-label">4. Visit type</span>
            <div className="toggle-group">
              <button type="button" className={`chip toggle-option ${visitType === 'in-person' ? 'selected' : ''}`} onClick={() => setVisitType('in-person')}>
                🏥 In-person<small>Visit the clinic</small>
              </button>
              <button type="button" className={`chip toggle-option ${visitType === 'video' ? 'selected' : ''}`} onClick={() => setVisitType('video')}>
                💻 Video<small>20% off consultation</small>
              </button>
            </div>
          </div>
        </div>

        <div className="card-box summary">
          <h3>Booking summary</h3>
          <div className="summary-row"><span>Doctor</span><span>{selectedDoctor ? selectedDoctor.name : '—'}</span></div>
          <div className="summary-row"><span>Speciality</span><span>{selectedDoctor ? selectedDoctor.specialization : '—'}</span></div>
          <div className="summary-row"><span>Date</span><span>{date ? date.split('-').reverse().join('/') : '—'}</span></div>
          <div className="summary-row"><span>Time</span><span>{timeSlot}</span></div>
          <div className="summary-row"><span>Visit</span><span style={{ textTransform: 'capitalize' }}>{visitType}</span></div>

          <div className="fee-box">
            <div className="fee-label">Payable fee:</div>
            <div className="fee-amount">
              {selectedDoctor && visitType === 'video' && <span className="strike">₹{selectedDoctor.consultationFee}</span>}
              ₹{payableFee}
            </div>
            <div className="fee-note">{visitType === 'video' ? '20% video discount applied' : 'Standard consultation fee'}</div>
          </div>

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Booking…' : 'Confirm booking'}
          </button>

          {result && (
            <div className="alert alert-success">
              ✅ Booked! Appointment No: <strong>{result}</strong>
            </div>
          )}
          {error && <div className="alert alert-error">⚠️ {error}</div>}
        </div>
      </form>
    </div>
  );
}
