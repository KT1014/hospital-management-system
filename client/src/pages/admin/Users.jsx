import { useState } from 'react';
import api, { errorText } from '../../api/client';
import { usePagedList } from '../../hooks';
import Pagination from '../../components/Pagination';
import { formatDate } from '../../utils';

export default function Users() {
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [actionError, setActionError] = useState('');

  const { items, page, pages, setPage, error, reload } = usePagedList('/users', { role, q });

  const toggle = async (u) => {
    setActionError('');
    try {
      await api.patch(`/users/${u._id}/status`, { isActive: !u.isActive });
      reload();
    } catch (err) {
      setActionError(errorText(err));
    }
  };

  return (
    <>
      <h1>Users</h1>
      <form className="card inline-form" onSubmit={(e) => { e.preventDefault(); setQ(search); }}>
        <input placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All roles</option>
          <option value="admin">Admin</option>
          <option value="doctor">Doctor</option>
          <option value="patient">Patient</option>
        </select>
        <button className="btn">Search</button>
      </form>

      {(error || actionError) && <div className="alert">{error || actionError}</div>}

      <div className="card">
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th /></tr></thead>
          <tbody>
            {items.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{formatDate(u.createdAt)}</td>
                <td>{u.isActive ? 'Active' : 'Disabled'}</td>
                <td className="actions">
                  <button className={`btn ${u.isActive ? 'btn-danger' : 'btn-light'}`} onClick={() => toggle(u)}>
                    {u.isActive ? 'Disable' : 'Enable'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} pages={pages} onChange={setPage} />
      </div>
    </>
  );
}
