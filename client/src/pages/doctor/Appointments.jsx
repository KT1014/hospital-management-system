import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorText } from '../../api/client';
import { usePagedList } from '../../hooks';
import AppointmentTable from '../../components/AppointmentTable';
import Pagination from '../../components/Pagination';
import { todayISO } from '../../utils';

export default function DoctorAppointments() {
  const [date, setDate] = useState(todayISO());
  const [status, setStatus] = useState('booked');
  const [actionError, setActionError] = useState('');
  const { items, page, pages, setPage, error, reload } = usePagedList('/appointments', { date, status });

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
      <h1>My Appointments</h1>
      <div className="card inline-form">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        {date && <button className="btn btn-light" onClick={() => setDate('')}>All dates</button>}
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="booked">Booked</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {(error || actionError) && <div className="alert">{error || actionError}</div>}

      <div className="card">
        <AppointmentTable
          items={items}
          showDoctor={false}
          renderActions={(a) => (
            <>
              {a.status === 'booked' && (
                <>
                  <Link className="btn" to={`/doctor/record/${a._id}`} state={{ appointment: a }}>Consult</Link>
                  <button className="btn btn-danger" onClick={() => cancel(a._id)}>Cancel</button>
                </>
              )}
              <Link className="btn btn-light" to={`/doctor/patients/${a.patient?._id}`}>History</Link>
            </>
          )}
        />
        <Pagination page={page} pages={pages} onChange={setPage} />
      </div>
    </>
  );
}
