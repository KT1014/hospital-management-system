import { useState } from 'react';
import api, { errorText } from '../../api/client';
import { usePagedList } from '../../hooks';
import AppointmentTable from '../../components/AppointmentTable';
import Pagination from '../../components/Pagination';

export default function AllAppointments() {
  const [status, setStatus] = useState('');
  const [date, setDate] = useState('');
  const [actionError, setActionError] = useState('');
  const { items, page, pages, setPage, error, reload } = usePagedList('/appointments', { status, date });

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
      <h1>All Appointments</h1>
      <div className="card inline-form">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="booked">Booked</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        {date && <button className="btn btn-light" onClick={() => setDate('')}>Clear date</button>}
      </div>
      {(error || actionError) && <div className="alert">{error || actionError}</div>}
      <div className="card">
        <AppointmentTable
          items={items}
          renderActions={(a) => a.status === 'booked' && (
            <button className="btn btn-danger" onClick={() => cancel(a._id)}>Cancel</button>
          )}
        />
        <Pagination page={page} pages={pages} onChange={setPage} />
      </div>
    </>
  );
}
