import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to load appointments');
        }

        const data = await res.json();
        setAppointments(data.appointments || []);
      } catch {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchAppointments();
    }
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Failed to cancel appointment.');
        return;
      }

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === data.appointment._id ? data.appointment : item
        )
      );
    } catch {
      setError('Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  const activeBookedCount = appointments.filter((a) => a.status === 'booked').length;
  const videoCount = appointments.filter((a) => a.visitType === 'video').length;

  return (
    <div className="page-container">
      <div className="page-hero">
        <div>
          <h1>My Appointments</h1>
          <p>Track upcoming visits, filter by visit type, or cancel booked slots.</p>
        </div>
        <Link to="/book" className="nav-pill-cta">
          + Book New Slot
        </Link>
      </div>

      {!loading && !error && (
        <div className="stats-strip">
          <div className="stat-card">
            <div className="stat-label">Total Bookings</div>
            <div className="stat-value">{appointments.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Upcoming Booked</div>
            <div className="stat-value" style={{ color: '#0aa84f' }}>
              {activeBookedCount}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Video Visits</div>
            <div className="stat-value" style={{ color: '#6d28d9' }}>
              {videoCount}
            </div>
          </div>
        </div>
      )}

      <div className="filters-bar">
        <span className="muted-text">
          Showing <strong>{filteredAppointments.length}</strong> of {appointments.length}{' '}
          appointments
        </span>

        <div className="filters-row">
          <label className="filter-group">
            Status:
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="booked">booked</option>
              <option value="checked-in">checked-in</option>
              <option value="in-consultation">in-consultation</option>
              <option value="completed">completed</option>
              <option value="cancelled">cancelled</option>
            </select>
          </label>

          <label className="filter-group">
            Visit Type:
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="All">All</option>
              <option value="in-person">in-person</option>
              <option value="video">video</option>
            </select>
          </label>
        </div>
      </div>

      {loading && <div className="loading-box">Loading your appointments…</div>}
      {error && <div className="error-banner">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <div className="empty-state">No appointments match the selected filters.</div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="cards-grid">
          {filteredAppointments.map((appt) => (
            <AppointmentCard
              key={appt._id}
              appointmentNo={appt.appointmentNo}
              doctorName={appt.doctorId?.name || 'Assigned Doctor'}
              date={appt.date}
              timeSlot={appt.timeSlot}
              visitType={appt.visitType}
              status={appt.status}
              fee={appt.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
