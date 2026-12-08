import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

export default function BookAppointmentPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);

  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [timeSlot, setTimeSlot] = useState('09:00');
  const [visitType, setVisitType] = useState('in-person');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedNo, setBookedNo] = useState('');

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
          const firstAvailable = data.doctors.find((d) => d.isAvailable);
          if (firstAvailable) {
            setDoctorId(firstAvailable._id);
          } else if (data.doctors.length > 0) {
            setDoctorId(data.doctors[0]._id);
          }
        }
      } catch {
        setError('Failed to load doctors list.');
      } finally {
        setLoadingDoctors(false);
      }
    };

    fetchDoctors();
  }, []);

  // Derive payable fee during render — never stored in separate state
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedNo('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not book appointment.');
        return;
      }

      setBookedNo(data.appointment.appointmentNo);
    } catch {
      setError('Network error while booking appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="booking-layout">
        <div className="page-hero">
          <div>
            <h1>Book Appointment</h1>
            <p>Choose your specialist, date, and preferred 30-minute morning slot.</p>
          </div>
        </div>

        <div className="form-card">
          {error && <div className="error-banner">{error}</div>}
          {bookedNo && (
            <div className="success-banner">
              ✓ Slot confirmed! Appointment Reference No: <strong>{bookedNo}</strong>
            </div>
          )}

          {loadingDoctors ? (
            <p className="loading-text">Loading specialists…</p>
          ) : (
            <form onSubmit={handleSubmit} className="form-stack">
              <label className="form-label">
                Select Doctor
                <select
                  value={doctorId}
                  onChange={(e) => setDoctorId(e.target.value)}
                  required
                >
                  <option value="">-- Select a doctor --</option>
                  {doctors.map((doc) => (
                    <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                      {!doc.isAvailable ? ' [Unavailable]' : ''}
                    </option>
                  ))}
                </select>
              </label>

              <label className="form-label">
                Appointment Date
                <input
                  type="date"
                  value={date}
                  min={new Date().toISOString().slice(0, 10)}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </label>

              <div className="form-label">
                <span>Time Slot</span>
                <div className="slot-grid">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      className={timeSlot === slot ? 'slot-pill selected' : 'slot-pill'}
                      onClick={() => setTimeSlot(slot)}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-label">
                <span>Visit Type</span>
                <div className="visit-toggle-grid">
                  <button
                    type="button"
                    className={
                      visitType === 'in-person' ? 'visit-option selected' : 'visit-option'
                    }
                    onClick={() => setVisitType('in-person')}
                  >
                    <strong>In-Person Clinic</strong>
                    <span>Standard consultation fee</span>
                  </button>
                  <button
                    type="button"
                    className={
                      visitType === 'video' ? 'visit-option selected' : 'visit-option'
                    }
                    onClick={() => setVisitType('video')}
                  >
                    <strong>Video Consultation</strong>
                    <span>20% discount applied</span>
                  </button>
                </div>
              </div>

              <div className="fee-preview">
                <span>Payable fee:</span>
                <strong>₹{payableFee}</strong>
              </div>

              <button
                type="submit"
                className="btn-primary"
                disabled={submitting || !doctorId}
              >
                {submitting ? 'Confirming Slot…' : 'Confirm Appointment →'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
