import { useEffect, useState } from 'react';
import api, { errorText } from '../../api/client';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function Profile() {
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/patients/me').then(({ data }) => {
      setForm({
        name: data.user.name,
        email: data.user.email,
        phone: data.phone || '',
        gender: data.gender || '',
        bloodGroup: data.bloodGroup || '',
        dob: data.dob ? data.dob.slice(0, 10) : '',
        address: data.address || '',
        allergies: (data.allergies || []).join(', '),
      });
    });
  }, []);

  if (!form) return <p>Loading...</p>;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    const { email, ...rest } = form;
    const payload = {
      ...rest,
      allergies: form.allergies.split(',').map((a) => a.trim()).filter(Boolean),
    };
    ['gender', 'bloodGroup', 'dob', 'phone'].forEach((k) => payload[k] === '' && delete payload[k]);

    try {
      await api.put('/patients/me', payload);
      setMessage('Profile saved');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <h1>My Profile</h1>
      {message && <div className="alert alert-ok">{message}</div>}
      {error && <div className="alert">{error}</div>}
      <form className="card form-grid" onSubmit={handleSubmit}>
        <div><label>Name</label><input value={form.name} onChange={set('name')} required /></div>
        <div><label>Email</label><input value={form.email} disabled /></div>
        <div><label>Phone</label><input value={form.phone} onChange={set('phone')} /></div>
        <div><label>Date of birth</label><input type="date" value={form.dob} onChange={set('dob')} /></div>
        <div>
          <label>Gender</label>
          <select value={form.gender} onChange={set('gender')}>
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div>
          <label>Blood group</label>
          <select value={form.bloodGroup} onChange={set('bloodGroup')}>
            <option value="">Select</option>
            {BLOOD_GROUPS.map((b) => <option key={b}>{b}</option>)}
          </select>
        </div>
        <div className="full"><label>Address</label><input value={form.address} onChange={set('address')} /></div>
        <div className="full"><label>Allergies (comma separated)</label><input value={form.allergies} onChange={set('allergies')} /></div>
        <div className="full"><button className="btn">Save</button></div>
      </form>
    </>
  );
}
