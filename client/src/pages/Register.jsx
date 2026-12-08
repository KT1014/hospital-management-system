import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../api/client';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', gender: '', dob: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const payload = { ...form };
      Object.keys(payload).forEach((k) => payload[k] === '' && delete payload[k]);
      await register(payload);
      navigate('/patient');
    } catch (err) {
      setError(errorText(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="card auth-card" onSubmit={handleSubmit}>
        <h1>Patient Registration</h1>
        {error && <div className="alert">{error}</div>}

        <label>Full name</label>
        <input value={form.name} onChange={set('name')} required />

        <label>Email</label>
        <input type="email" value={form.email} onChange={set('email')} required />

        <label>Password</label>
        <input type="password" minLength={6} value={form.password} onChange={set('password')} required />

        <div className="row">
          <div>
            <label>Phone</label>
            <input value={form.phone} onChange={set('phone')} />
          </div>
          <div>
            <label>Gender</label>
            <select value={form.gender} onChange={set('gender')}>
              <option value="">Select</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        <label>Date of birth</label>
        <input type="date" value={form.dob} onChange={set('dob')} />

        <button className="btn" disabled={busy}>{busy ? 'Creating...' : 'Register'}</button>
        <p className="small">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
