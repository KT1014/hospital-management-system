import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePagedList } from '../../hooks';
import Pagination from '../../components/Pagination';
import { ageFrom } from '../../utils';

export default function MyPatients() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const { items, page, pages, setPage, error } = usePagedList('/patients', { q });

  return (
    <>
      <h1>My Patients</h1>
      <form className="card inline-form" onSubmit={(e) => { e.preventDefault(); setQ(search); }}>
        <input placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn">Search</button>
      </form>
      {error && <div className="alert">{error}</div>}
      <div className="card">
        {items.length === 0 ? <p className="muted">No patients yet.</p> : (
          <table className="table">
            <thead><tr><th>Name</th><th>Age</th><th>Gender</th><th>Blood group</th><th>Phone</th><th /></tr></thead>
            <tbody>
              {items.map((p) => (
                <tr key={p._id}>
                  <td>{p.user?.name}</td>
                  <td>{ageFrom(p.dob)}</td>
                  <td>{p.gender || '-'}</td>
                  <td>{p.bloodGroup || '-'}</td>
                  <td>{p.phone || '-'}</td>
                  <td className="actions"><Link className="btn btn-light" to={`/doctor/patients/${p._id}`}>History</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <Pagination page={page} pages={pages} onChange={setPage} />
      </div>
    </>
  );
}
