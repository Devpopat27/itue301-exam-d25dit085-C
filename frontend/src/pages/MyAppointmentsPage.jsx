import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import { API_URL } from '../api';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [visitFilter, setVisitFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          // token expired / invalid -> log out and go to login
          logout();
          navigate('/');
          return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();
        setAppointments(data.data);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, logout, navigate]);

  // Cancel: PATCH, then replace ONLY that item in state (no re-fetch)
  const handleCancel = async (appointmentNo) => {
    const appt = appointments.find((a) => a.appointmentNo === appointmentNo);
    try {
      const res = await fetch(`${API_URL}/appointments/${appt._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setAppointments((prev) => prev.map((a) => (a._id === data.data._id ? data.data : a)));
    } catch (err) {
      alert(err.message);
    }
  };

  // Both filters combined, done on the client (no new API call)
  const filtered = appointments.filter(
    (a) => (statusFilter === 'All' || a.status === statusFilter) && (visitFilter === 'All' || a.visitType === visitFilter)
  );

  if (loading) return <p className="page">Loading appointments...</p>;
  if (error) return <p className="page error">{error}</p>;

  return (
    <div className="page">
      <h2>My Appointments</h2>
      <div className="filters">
        <label>
          Status:{' '}
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Visit type:{' '}
          <select value={visitFilter} onChange={(e) => setVisitFilter(e.target.value)}>
            {['All', 'in-person', 'video'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>

      {filtered.length === 0 && <p>No appointments found.</p>}
      <div className="card-grid">
        {filtered.map((a) => (
          <AppointmentCard
            key={a._id}
            appointmentNo={a.appointmentNo}
            doctorName={a.doctorId?.name}
            date={a.date}
            timeSlot={a.timeSlot}
            visitType={a.visitType}
            status={a.status}
            fee={a.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
