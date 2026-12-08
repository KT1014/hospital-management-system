import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errorText } from '../../api/client';
import { todayISO } from '../../utils';

export default function BookAppointment() {
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [department, setDepartment] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/departments').then(({ data }) => setDepartments(data));
  }, []);

  useEffect(() => {
    setDoctorId('');
    api.get('/doctors', { params: department ? { department } : {} }).then(({ data }) => setDoctors(data));
  }, [department]);

  // refresh free slots whenever doctor or date changes
  useEffect(() => {
    setSlot('');
    if (!doctorId || !date) return setSlots([]);
    api.get(`/doctors/${doctorId}/slots`, { params: { date } })
      .then(({ data }) => setSlots(data.slots))
      .catch((err) => setError(errorText(err)));
  }, [doctorId, date]);

  const selected = doctors.find((d) => d._id === doctorId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/appointments', { doctorId, date, slot, reason });
      navigate('/patient');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <h1>Book Appointment</h1>
      {error && <div className="alert">{error}</div>}

      <form className="card" onSubmit={handleSubmit}>
        <div className="row">
          <div>
            <label>Department</label>
            <select value={department} onChange={(e) => setDepartment(e.target.value)}>
              <option value="">All departments</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label>Doctor</label>
            <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} required>
              <option value="">Select doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id}>{d.user.name} - {d.specialization}</option>
              ))}
            </select>
          </div>
        </div>

        {selected && (
          <p className="muted small">
            {selected.qualification} &middot; {selected.experience} yrs experience &middot; Fee Rs. {selected.fee} &middot; Available {selected.availableDays.join(', ')}
          </p>
        )}

        <label>Date</label>
        <input type="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} required />

        <label>Time slot</label>
        {doctorId && slots.length === 0 && <p className="muted small">No free slots on this day.</p>}
        <div className="chips">
          {slots.map((s) => (
            <button type="button" key={s} className={`chip ${slot === s ? 'active' : ''}`} onClick={() => setSlot(s)}>{s}</button>
          ))}
        </div>

        <label>Reason for visit</label>
        <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} />

        <button className="btn" disabled={!slot}>Confirm booking</button>
      </form>
    </>
  );
}
