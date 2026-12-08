import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function DoctorPanel() {
  const { role, token } = useAuth();
  const [appointmentId, setAppointmentId] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const [doctors, setDoctors] = useState([]);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok) setDoctors(data.doctors || []);
      } catch {
        // Ignore non-blocking load error
      }
    };
    loadDoctors();
  }, []);

  if (role !== 'doctor') {
    return <Navigate to="/my-appointments" replace />;
  }

  const handleAdvanceStatus = async (e) => {
    e.preventDefault();
    setStatusMessage('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/appointments/${appointmentId}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not update status.');
        return;
      }
      setStatusMessage(
        `Appointment ${data.appointment.appointmentNo} moved to "${data.appointment.status}".`
      );
      setAppointmentId('');
    } catch {
      setError('Network error while updating appointment status.');
    }
  };

  const handleToggleAvailability = async (docId) => {
    setStatusMessage('');
    setError('');
    try {
      const res = await fetch(`${API_URL}/doctors/${docId}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not toggle availability.');
        return;
      }
      setDoctors((prev) =>
        prev.map((d) => (d._id === data.doctor._id ? data.doctor : d))
      );
      setStatusMessage(
        `${data.doctor.name} availability set to ${
          data.doctor.isAvailable ? 'Available' : 'Unavailable'
        } (cache invalidated).`
      );
    } catch {
      setError('Network error while toggling availability.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-hero">
        <div>
          <h1>Doctor Workspace &amp; Status Console</h1>
          <p>
            Advance patient consultations forward and manage live doctor availability.
          </p>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {statusMessage && <div className="success-banner">{statusMessage}</div>}

      <div className="doctor-grid">
        <section className="form-card">
          <h2>Advance Appointment Status</h2>
          <p className="muted-text">
            Forward-only workflow: booked → checked-in → in-consultation → completed.
          </p>
          <form onSubmit={handleAdvanceStatus} className="form-stack">
            <label className="form-label">
              Appointment ObjectId
              <input
                type="text"
                value={appointmentId}
                onChange={(e) => setAppointmentId(e.target.value)}
                required
                placeholder="Paste MongoDB appointment _id"
              />
            </label>
            <button type="submit" className="btn-primary">
              Move to Next Status →
            </button>
          </form>
        </section>

        <section className="form-card">
          <h2>Doctor Availability</h2>
          <p className="muted-text">
            Toggling availability clears the node-cache entry immediately.
          </p>
          <div className="doctor-list">
            {doctors.map((doc) => (
              <div key={doc._id} className="doctor-row">
                <div>
                  <strong>
                    <span
                      className="availability-dot"
                      style={{
                        backgroundColor: doc.isAvailable ? '#0aa84f' : '#ef4444',
                      }}
                    />
                    {doc.name}
                  </strong>
                  <div className="muted-text">
                    {doc.specialization} · ₹{doc.consultationFee}
                  </div>
                </div>
                <button
                  type="button"
                  className={doc.isAvailable ? 'btn-secondary' : 'btn-primary'}
                  onClick={() => handleToggleAvailability(doc._id)}
                >
                  {doc.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
