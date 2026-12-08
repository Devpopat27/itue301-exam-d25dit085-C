import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import { API_URL } from '../api';

export default function MyAppointmentsPage() {
  const { token, user, logout } = useAuth();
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
    if (!window.confirm(`Cancel appointment ${appointmentNo}?`)) return;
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

  // Derived stats for the summary tiles
  const count = (s) => appointments.filter((a) => a.status === s).length;
  const active = appointments.filter((a) => ['booked', 'checked-in', 'in-consultation'].includes(a.status)).length;

  if (loading) {
    return (
      <div className="page loading-box">
        <div className="spinner" />
        Loading your appointments…
      </div>
    );
  }
  if (error) {
    return (
      <div className="page">
        <div className="alert alert-error">⚠️ {error}</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">My appointments</h1>
          <p className="page-subtitle">Hello {user?.name}, here is everything you have booked with MediSlot.</p>
        </div>
        <Link to="/book" className="btn btn-primary" style={{ textDecoration: 'none' }}>+ New appointment</Link>
      </div>

      <div className="stats">
        <div className="card-box stat">
          <div className="stat-icon" style={{ background: '#e0f2fe' }}>📋</div>
          <div><div className="stat-value">{appointments.length}</div><div className="stat-label">Total</div></div>
        </div>
        <div className="card-box stat">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>⏳</div>
          <div><div className="stat-value">{active}</div><div className="stat-label">Upcoming / active</div></div>
        </div>
        <div className="card-box stat">
          <div className="stat-icon" style={{ background: '#dcfce7' }}>✅</div>
          <div><div className="stat-value">{count('completed')}</div><div className="stat-label">Completed</div></div>
        </div>
        <div className="card-box stat">
          <div className="stat-icon" style={{ background: '#f3f4f6' }}>✖️</div>
          <div><div className="stat-value">{count('cancelled')}</div><div className="stat-label">Cancelled</div></div>
        </div>
      </div>

      <div className="card-box filter-bar">
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" className="input" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="visit">Visit type</label>
          <select id="visit" className="input" value={visitFilter} onChange={(e) => setVisitFilter(e.target.value)}>
            {['All', 'in-person', 'video'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </div>
        <span className="result-count">
          Showing {filtered.length} of {appointments.length}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="card-box empty">
          <div className="empty-icon">🗓️</div>
          No appointments match these filters.
        </div>
      ) : (
        <div className="card-grid">
          {filtered.map((a) => (
            <AppointmentCard
              key={a._id}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name}
              specialization={a.doctorId?.specialization}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
