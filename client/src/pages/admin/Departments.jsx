import { useEffect, useState } from 'react';
import api, { errorText } from '../../api/client';

export default function Departments() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/departments').then(({ data }) => setList(data));

  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setForm({ name: '', description: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) await api.put(`/departments/${editingId}`, form);
      else await api.post('/departments', form);
      reset();
      load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    try {
      await api.delete(`/departments/${id}`);
      load();
    } catch (err) {
      setError(errorText(err));
    }
  };

  return (
    <>
      <h1>Departments</h1>
      {error && <div className="alert">{error}</div>}

      <form className="card inline-form" onSubmit={handleSubmit}>
        <input placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn">{editingId ? 'Update' : 'Add'}</button>
        {editingId && <button type="button" className="btn btn-light" onClick={reset}>Cancel</button>}
      </form>

      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Description</th><th /></tr></thead>
          <tbody>
            {list.map((d) => (
              <tr key={d._id}>
                <td>{d.name}</td>
                <td>{d.description || '-'}</td>
                <td className="actions">
                  <button className="btn btn-light" onClick={() => { setEditingId(d._id); setForm({ name: d.name, description: d.description || '' }); }}>Edit</button>
                  <button className="btn btn-danger" onClick={() => handleDelete(d._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
