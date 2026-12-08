import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../../api/client';
import { usePagedList } from '../../hooks';
import AppointmentTable from '../../components/AppointmentTable';
import Pagination from '../../components/Pagination';

export default function MyAppointments() {
  const [status, setStatus] = useState('');
  const [actionError, setActionError] = useState('');
  const { items, page, pages, setPage, error, reload } = usePagedList('/appointments', { status });

  const cancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/status`, { status: 'cancelled' });
      reload();
    } catch (err) {
      setActionError(errorText(err));
    }
  };

  return (
    <>
      <div className="page-head">
        <h1>My Appointments</h1>
        <Link className="btn" to="/patient/book">Book new</Link>
      </div>
      <div className="card inline-form">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All</option>
          <option value="booked">Upcoming</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {(error || actionError) && <div className="alert">{error || actionError}</div>}
      <div className="card">
        <AppointmentTable
          items={items}
          showPatient={false}
          renderActions={(a) => a.status === 'booked' && (
            <button className="btn btn-danger" onClick={() => cancel(a._id)}>Cancel</button>
          )}
        />
        <Pagination page={page} pages={pages} onChange={setPage} />
      </div>
    </>
  );
}
