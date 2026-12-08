import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/admin/Dashboard';
import ManageDoctors from './pages/admin/Doctors';
import Departments from './pages/admin/Departments';
import Users from './pages/admin/Users';
import AllAppointments from './pages/admin/Appointments';

import DoctorAppointments from './pages/doctor/Appointments';
import WriteRecord from './pages/doctor/WriteRecord';
import MyPatients from './pages/doctor/Patients';
import PatientHistory from './pages/doctor/PatientHistory';
import Availability from './pages/doctor/Availability';

import MyAppointments from './pages/patient/MyAppointments';
import BookAppointment from './pages/patient/BookAppointment';
import Records from './pages/patient/Records';
import Profile from './pages/patient/Profile';

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}`} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<HomeRedirect />} />

      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route element={<Layout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<ManageDoctors />} />
          <Route path="/admin/departments" element={<Departments />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/appointments" element={<AllAppointments />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['doctor']} />}>
        <Route element={<Layout />}>
          <Route path="/doctor" element={<DoctorAppointments />} />
          <Route path="/doctor/record/:appointmentId" element={<WriteRecord />} />
          <Route path="/doctor/patients" element={<MyPatients />} />
          <Route path="/doctor/patients/:patientId" element={<PatientHistory />} />
          <Route path="/doctor/availability" element={<Availability />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['patient']} />}>
        <Route element={<Layout />}>
          <Route path="/patient" element={<MyAppointments />} />
          <Route path="/patient/book" element={<BookAppointment />} />
          <Route path="/patient/records" element={<Records />} />
          <Route path="/patient/profile" element={<Profile />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
