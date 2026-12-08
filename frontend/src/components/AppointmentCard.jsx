const STATUS_COLOUR_MAP = {
  booked: {
    backgroundColor: '#dbeafe',
    color: '#1d4ed8',
    borderColor: '#93c5fd',
    accent: '#2563eb',
  },
  'checked-in': {
    backgroundColor: '#ccfbf1',
    color: '#0f766e',
    borderColor: '#5eead4',
    accent: '#0d9488',
  },
  'in-consultation': {
    backgroundColor: '#ffedd5',
    color: '#c2410c',
    borderColor: '#fdba74',
    accent: '#ea580c',
  },
  completed: {
    backgroundColor: '#dcfce7',
    color: '#15803d',
    borderColor: '#86efac',
    accent: '#0aa84f',
  },
  cancelled: {
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    borderColor: '#d1d5db',
    accent: '#9ca3af',
  },
};

const formatDateDDMMYYYY = (dateValue) => {
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return String(dateValue);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
};

export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const badgeStyle = STATUS_COLOUR_MAP[status] || STATUS_COLOUR_MAP.booked;

  return (
    <div className="appointment-card">
      <div className="card-accent" style={{ backgroundColor: badgeStyle.accent }} />

      <div className="card-header">
        <div>
          <span className="appointment-no">{appointmentNo}</span>
          {visitType === 'video' && <span className="video-tag">VIDEO</span>}
        </div>
        <span
          className="status-pill"
          style={{
            backgroundColor: badgeStyle.backgroundColor,
            color: badgeStyle.color,
            border: `1px solid ${badgeStyle.borderColor}`,
          }}
        >
          {status}
        </span>
      </div>

      <div className="card-body">
        <p className="doctor-name">{doctorName}</p>
        <div className="card-meta">
          <div className="meta-item">
            <span className="meta-label">Date</span>
            <span className="meta-val">{formatDateDDMMYYYY(date)}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Time Slot</span>
            <span className="meta-val">{timeSlot}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Visit Type</span>
            <span className="meta-val">{visitType}</span>
          </div>
          <div className="meta-item">
            <span className="meta-label">Fee</span>
            <span className="meta-val">₹{fee}</span>
          </div>
        </div>
      </div>

      {status === 'booked' && (
        <div className="card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(appointmentNo)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
