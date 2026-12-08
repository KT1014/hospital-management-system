import { formatDate } from '../utils';

export default function RecordCard({ record }) {
  return (
    <div className="card record">
      <div className="record-head">
        <strong>{record.diagnosis}</strong>
        <span className="muted small">
          {formatDate(record.appointment?.date || record.createdAt)} &middot; {record.doctor?.user?.name} ({record.doctor?.specialization})
        </span>
      </div>
      {record.symptoms && <p><b>Symptoms:</b> {record.symptoms}</p>}
      {record.medicines?.length > 0 && (
        <table className="table compact">
          <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Days</th></tr></thead>
          <tbody>
            {record.medicines.map((m, i) => (
              <tr key={i}><td>{m.name}</td><td>{m.dosage || '-'}</td><td>{m.frequency || '-'}</td><td>{m.days || '-'}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {record.notes && <p><b>Advice:</b> {record.notes}</p>}
      {record.followUpDate && <p className="small">Follow-up on {formatDate(record.followUpDate)}</p>}
    </div>
  );
}
