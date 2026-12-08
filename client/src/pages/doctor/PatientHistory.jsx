import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errorText } from '../../api/client';
import RecordCard from '../../components/RecordCard';

export default function PatientHistory() {
  const { patientId } = useParams();
  const [records, setRecords] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/records', { params: { patientId } })
      .then(({ data }) => setRecords(data))
      .catch((err) => setError(errorText(err)));
  }, [patientId]);

  if (error) return <div className="alert">{error}</div>;
  if (!records) return <p>Loading...</p>;

  return (
    <>
      <h1>{records[0]?.patient?.user?.name || 'Patient'} - History</h1>
      {records.length === 0 && <p className="muted">No previous records.</p>}
      {records.map((r) => <RecordCard key={r._id} record={r} />)}
    </>
  );
}
