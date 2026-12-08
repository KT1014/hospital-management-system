import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { errorText } from '../../api/client';
import { formatDate } from '../../utils';

const emptyMedicine = { name: '', dosage: '', frequency: '', days: '' };

export default function WriteRecord() {
  const { appointmentId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const appointment = state?.appointment;

  const [form, setForm] = useState({ diagnosis: '', symptoms: '', notes: '', followUpDate: '' });
  const [medicines, setMedicines] = useState([{ ...emptyMedicine }]);
  const [error, setError] = useState('');

  const updateMedicine = (i, key, value) => {
    setMedicines(medicines.map((m, idx) => (idx === i ? { ...m, [key]: value } : m)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/records', {
        appointmentId,
        ...form,
        followUpDate: form.followUpDate || undefined,
        medicines: medicines
          .filter((m) => m.name.trim())
          .map((m) => ({ ...m, days: m.days ? Number(m.days) : undefined })),
      });
      navigate('/doctor');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <h1>Consultation</h1>
      {appointment && (
        <p className="muted">
          {appointment.patient?.user?.name} &middot; {formatDate(appointment.date)} at {appointment.slot}
          {appointment.reason && <> &middot; {appointment.reason}</>}
        </p>
      )}
      {error && <div className="alert">{error}</div>}

      <form className="card" onSubmit={handleSubmit}>
        <label>Symptoms</label>
        <textarea rows={2} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />

        <label>Diagnosis</label>
        <input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} required />

        <label>Medicines</label>
        {medicines.map((m, i) => (
          <div className="medicine-row" key={i}>
            <input placeholder="Medicine" value={m.name} onChange={(e) => updateMedicine(i, 'name', e.target.value)} />
            <input placeholder="Dosage (500mg)" value={m.dosage} onChange={(e) => updateMedicine(i, 'dosage', e.target.value)} />
            <input placeholder="Frequency (1-0-1)" value={m.frequency} onChange={(e) => updateMedicine(i, 'frequency', e.target.value)} />
            <input placeholder="Days" type="number" min="1" value={m.days} onChange={(e) => updateMedicine(i, 'days', e.target.value)} />
            <button type="button" className="btn btn-light" onClick={() => setMedicines(medicines.filter((_, idx) => idx !== i))}>x</button>
          </div>
        ))}
        <button type="button" className="btn btn-light" onClick={() => setMedicines([...medicines, { ...emptyMedicine }])}>
          + Add medicine
        </button>

        <label>Notes / advice</label>
        <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />

        <label>Follow-up date</label>
        <input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />

        <button className="btn">Save and complete appointment</button>
      </form>
    </>
  );
}
