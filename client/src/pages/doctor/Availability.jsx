import { useEffect, useState } from 'react';
import api, { errorText } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Availability() {
  const { profile, reload } = useAuth();
  const [days, setDays] = useState([]);
  const [slots, setSlots] = useState([]);
  const [newSlot, setNewSlot] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setDays(profile.availableDays || []);
      setSlots(profile.slots || []);
    }
  }, [profile]);

  const toggleDay = (d) => setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]);

  const addSlot = () => {
    if (newSlot && !slots.includes(newSlot)) setSlots([...slots, newSlot].sort());
    setNewSlot('');
  };

  const save = async () => {
    setError('');
    setMessage('');
    try {
      await api.patch('/doctors/me/availability', { availableDays: days, slots });
      await reload();
      setMessage('Availability updated');
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <h1>Availability</h1>
      {message && <div className="alert alert-ok">{message}</div>}
      {error && <div className="alert">{error}</div>}

      <div className="card">
        <h3>Working days</h3>
        <div className="chips">
          {DAYS.map((d) => (
            <button key={d} type="button" className={`chip ${days.includes(d) ? 'active' : ''}`} onClick={() => toggleDay(d)}>
              {d}
            </button>
          ))}
        </div>

        <h3>Time slots</h3>
        <div className="chips">
          {slots.map((s) => (
            <span key={s} className="chip active">
              {s} <button type="button" className="chip-x" onClick={() => setSlots(slots.filter((x) => x !== s))}>x</button>
            </span>
          ))}
        </div>
        <div className="inline-form">
          <input type="time" value={newSlot} onChange={(e) => setNewSlot(e.target.value)} />
          <button type="button" className="btn btn-light" onClick={addSlot}>Add slot</button>
        </div>

        <button className="btn" onClick={save}>Save</button>
      </div>
    </>
  );
}
