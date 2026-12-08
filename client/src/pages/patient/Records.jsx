import { useEffect, useState } from 'react';
import api, { errorText } from '../../api/client';
import RecordCard from '../../components/RecordCard';

export default function Records() {
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/records')
      .then(({ data }) => setRecords(data))
      .catch((err) => setError(errorText(err)));
  }, []);

  if (error) return <div className="alert">{error}</div>;
  if (!records) return <p>Loading...</p>;

  return (
    <>
      <h1>Medical Records</h1>
      {records.length === 0 && <p className="muted">No records yet. They appear here after a consultation.</p>}
      {records.map((r) => <RecordCard key={r._id} record={r} />)}
    </>
  );
}
