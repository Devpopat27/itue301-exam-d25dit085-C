import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../api';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);
    try {
      if (isRegister) {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);
        setMessage({ type: 'success', text: 'Account created! Please sign in.' });
        setIsRegister(false);
        return;
      }
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      login(data.user, data.token);
      navigate(data.user.role === 'doctor' ? '/doctor' : '/my-appointments');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-hero">
        <h1>Your clinic visit,<br />booked in seconds.</h1>
        <p>MediSlot lets patients book, track and cancel doctor appointments online. No phone queues, no double bookings.</p>
        <ul className="hero-features">
          <li><span className="tick">✓</span> Live slot availability for every doctor</li>
          <li><span className="tick">✓</span> In-person or video consultation (20% off)</li>
          <li><span className="tick">✓</span> Track every appointment status in real time</li>
        </ul>
      </div>

      <div className="auth-panel">
        <div className="card-box auth-card">
          <h2>{isRegister ? 'Create account' : 'Welcome back'}</h2>
          <p className="page-subtitle">{isRegister ? 'Register as a new patient' : 'Sign in to manage your appointments'}</p>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <div className="field">
                <label>Full name</label>
                <input className="input" name="name" placeholder="Ravi Patel" value={form.name} onChange={handleChange} required />
              </div>
            )}
            <div className="field">
              <label>Email</label>
              <input className="input" name="email" type="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Password</label>
              <input className="input" name="password" type="password" placeholder="Enter your password" value={form.password} onChange={handleChange} required />
            </div>
            {isRegister && (
              <div className="field">
                <label>Phone</label>
                <input className="input" name="phone" placeholder="10-digit mobile number" value={form.phone} onChange={handleChange} />
              </div>
            )}
            <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
              {loading ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
            </button>
          </form>

          {message.text && <div className={`alert alert-${message.type}`}>{message.text}</div>}

          <p className="switch-text">
            {isRegister ? 'Already have an account? ' : 'New patient? '}
            <button className="link-btn" onClick={() => setIsRegister(!isRegister)}>
              {isRegister ? 'Sign in' : 'Create an account'}
            </button>
          </p>

          {!isRegister && (
            <div className="demo-box">
              <strong>Demo logins</strong><br />
              Patient: patient@medislot.com / patient123<br />
              Doctor: doctor@medislot.com / doctor123
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
