import StatusBadge from './StatusBadge';
import { formatDate } from '../utils';

// Shared by all three roles. `renderActions` lets each page decide which buttons to show.
export default function AppointmentTable({ items, showPatient = true, showDoctor = true, renderActions }) {
  if (!items.length) return <p className="muted">No appointments found.</p>;

  return (
    <table className="table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Time</th>
          {showPatient && <th>Patient</th>}
          {showDoctor && <th>Doctor</th>}
          <th>Reason</th>
          <th>Status</th>
          {renderActions && <th />}
        </tr>
      </thead>
      <tbody>
        {items.map((a) => (
          <tr key={a._id}>
            <td>{formatDate(a.date)}</td>
            <td>{a.slot}</td>
            {showPatient && <td>{a.patient?.user?.name}</td>}
            {showDoctor && (
              <td>
                {a.doctor?.user?.name}
                <div className="muted small">{a.doctor?.department?.name}</div>
              </td>
            )}
            <td>{a.reason || '-'}</td>
            <td><StatusBadge status={a.status} /></td>
            {renderActions && <td className="actions">{renderActions(a)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
