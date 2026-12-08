import { useEffect, useState } from 'react';
import api, { errorText } from '../../api/client';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const EMPTY = {
  name: '', email: '', password: '', department: '', specialization: '',
  qualification: '', experience: 0, fee: 0,
};

export default function ManageDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = () => api.get('/doctors').then(({ data }) => setDoctors(data));

  useEffect(() => {
    load();
    api.get('/departments').then(({ data }) => setDepartments(data));
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/doctors', {
        ...form,
        experience: Number(form.experience),
        fee: Number(form.fee),
        // sensible default timetable, the doctor can change it later
        availableDays: DAYS.slice(0, 6),
        slots: ['10:00', '10:30', '11:00', '11:30', '12:00', '16:00', '16:30', '17:00'],
      });
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>Doctors</h1>
        <button className="btn" onClick={() => setShowForm(!showForm)}>{showForm ? 'Close' : 'Add doctor'}</button>
      </div>

      {showForm && (
        <form className="card form-grid" onSubmit={handleSubmit}>
          {error && <div className="alert full">{error}</div>}
          <div><label>Name</label><input value={form.name} onChange={set('name')} required /></div>
          <div><label>Email</label><input type="email" value={form.email} onChange={set('email')} required /></div>
          <div><label>Temporary password</label><input value={form.password} onChange={set('password')} minLength={6} required /></div>
          <div>
            <label>Department</label>
            <select value={form.department} onChange={set('department')} required>
              <option value="">Select</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div><label>Specialization</label><input value={form.specialization} onChange={set('specialization')} required /></div>
          <div><label>Qualification</label><input value={form.qualification} onChange={set('qualification')} /></div>
          <div><label>Experience (years)</label><input type="number" min="0" value={form.experience} onChange={set('experience')} /></div>
          <div><label>Consultation fee</label><input type="number" min="0" value={form.fee} onChange={set('fee')} /></div>
          <div className="full"><button className="btn">Save doctor</button></div>
        </form>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr><th>Name</th><th>Department</th><th>Specialization</th><th>Experience</th><th>Fee</th><th>Days</th></tr>
          </thead>
          <tbody>
            {doctors.map((d) => (
              <tr key={d._id}>
                <td>{d.user.name}<div className="muted small">{d.user.email}</div></td>
                <td>{d.department?.name}</td>
                <td>{d.specialization}</td>
                <td>{d.experience} yrs</td>
                <td>Rs. {d.fee}</td>
                <td className="small">{d.availableDays.join(', ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
