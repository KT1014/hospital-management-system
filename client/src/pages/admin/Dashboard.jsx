import { useEffect, useState } from 'react';
import api, { errorText } from '../../api/client';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/stats')
      .then(({ data }) => setStats(data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!stats) return <p>Loading...</p>;

  const cards = [
    ['Doctors', stats.users.doctor || 0],
    ['Patients', stats.users.patient || 0],
    ['Departments', stats.departments],
    ["Today's appointments", stats.todayAppointments],
    ['Booked', stats.appointments.booked || 0],
    ['Completed', stats.appointments.completed || 0],
    ['Cancelled', stats.appointments.cancelled || 0],
  ];

  const max = Math.max(1, ...stats.byDepartment.map((d) => d.count));

  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        {cards.map(([label, value]) => (
          <div className="card stat" key={label}>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="card">
        <h3>Appointments by department</h3>
        {stats.byDepartment.length === 0 && <p className="muted">No appointments yet.</p>}
        {stats.byDepartment.map((d) => (
          <div className="bar-row" key={d.department}>
            <span>{d.department}</span>
            <div className="bar"><div style={{ width: `${(d.count / max) * 100}%` }} /></div>
            <span>{d.count}</span>
          </div>
        ))}
      </div>
    </>
  );
}
