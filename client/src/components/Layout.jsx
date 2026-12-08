import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LINKS = {
  admin: [
    ['/admin', 'Dashboard'],
    ['/admin/doctors', 'Doctors'],
    ['/admin/departments', 'Departments'],
    ['/admin/users', 'Users'],
    ['/admin/appointments', 'Appointments'],
  ],
  doctor: [
    ['/doctor', 'Appointments'],
    ['/doctor/patients', 'My Patients'],
    ['/doctor/availability', 'Availability'],
  ],
  patient: [
    ['/patient', 'My Appointments'],
    ['/patient/book', 'Book Appointment'],
    ['/patient/records', 'Medical Records'],
    ['/patient/profile', 'Profile'],
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className="sidebar">
        <h2 className="brand">CarePoint</h2>
        <nav>
          {LINKS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div>{user.name}</div>
          <small className="muted">{user.role}</small>
          <button className="btn btn-light" onClick={handleLogout}>Logout</button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
