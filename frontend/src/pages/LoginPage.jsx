import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

const SPECIALITIES = [
  { name: 'Cardiology', desc: 'Heart & Vascular' },
  { name: 'Dermatology', desc: 'Skin & Hair Care' },
  { name: 'Neurology', desc: 'Brain & Nerves' },
  { name: 'Orthopedics', desc: 'Bones & Joints' },
];

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Interactive landing search bar state
  const [selectedSpeciality, setSelectedSpeciality] = useState('');
  const [visitMode, setVisitMode] = useState('in-person');
  const [searchDate, setSearchDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [doctors, setDoctors] = useState([]);

  const { login, token, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok && Array.isArray(data.doctors)) {
          setDoctors(data.doctors);
        }
      } catch {
        // Non-blocking preview fetch
      }
    };
    loadDoctors();
  }, []);

  const filteredPreviewDoctors = doctors.filter(
    (d) => !selectedSpeciality || d.specialization === selectedSpeciality
  );

  const handleSearchClick = () => {
    if (token) {
      navigate('/book');
    } else {
      const el = document.getElementById('auth-panel');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      setMessage('Sign in or register to lock your chosen specialist slot.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login';
      const payload = isRegister
        ? { name, email, password, phone }
        : { email, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }

      if (isRegister) {
        setMessage('Registration successful! Please sign in with your credentials.');
        setIsRegister(false);
        setPassword('');
        return;
      }

      login(data.user, data.token);
      if (data.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/my-appointments');
      }
    } catch {
      setError('Unable to reach server. Please ensure the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="landing-hero">
        <div>
          <h1 className="hero-title">
            Your health,
            <span className="accent">on your time.</span>
          </h1>
          <p className="hero-subtitle">
            Find trusted specialists and book the care you need in just a few clicks.
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn-forest" onClick={handleSearchClick}>
              {token ? 'Book an appointment →' : 'Find a doctor →'}
            </button>
            <a href="#how-it-works" className="hero-text-link">
              How MediSlot works
            </a>
          </div>

          <div className="trust-strip">
            <div className="avatar-stack">
              <div className="avatar-dot" style={{ backgroundColor: '#0aa84f' }}>
                AM
              </div>
              <div className="avatar-dot" style={{ backgroundColor: '#063d23' }}>
                RP
              </div>
              <div className="avatar-dot" style={{ backgroundColor: '#0f766e' }}>
                MN
              </div>
              <div className="avatar-dot avatar-plus">+</div>
            </div>
            <span className="trust-text">Care made simpler for every visit</span>
          </div>
        </div>

        {/* Right Hero Stage: Floating Doctor/Slot Pills + Login Card */}
        <div className="hero-right-stage" id="auth-panel">
          <div className="hero-floating-top">
            <div className="mini-doctor-pill">
              <div className="mini-doctor-avatar">AS</div>
              <div>
                <strong>Dr. Ananya Sharma</strong>
                <span>Cardiology · ₹800</span>
              </div>
            </div>
            <div className="mini-confirmed-pill">
              <span className="confirm-check">✓</span>
              Slot confirmed
            </div>
          </div>

          <div className="auth-card">
            <div className="tab-switcher">
              <button
                type="button"
                className={!isRegister ? 'tab-btn active' : 'tab-btn'}
                onClick={() => {
                  setIsRegister(false);
                  setError('');
                  setMessage('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={isRegister ? 'tab-btn active' : 'tab-btn'}
                onClick={() => {
                  setIsRegister(true);
                  setError('');
                  setMessage('');
                }}
              >
                Register
              </button>
            </div>

            <h1>{isRegister ? 'Create Patient Account' : 'Sign in to MediSlot'}</h1>
            <p className="muted-text">
              {isRegister
                ? 'Register to book clinic and discounted video visits.'
                : 'Access your bookings or open the doctor workspace.'}
            </p>

            {token && (
              <div className="info-banner">
                Signed in as <strong>{role}</strong>.{' '}
                <button
                  type="button"
                  className="link-button"
                  onClick={() =>
                    navigate(role === 'doctor' ? '/doctor' : '/my-appointments')
                  }
                >
                  Open dashboard
                </button>
              </div>
            )}

            {error && <div className="error-banner">{error}</div>}
            {message && <div className="success-banner">{message}</div>}

            <form onSubmit={handleSubmit} className="form-stack">
              {isRegister && (
                <>
                  <label className="form-label">
                    Full Name
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Aarav Mehta"
                    />
                  </label>

                  <label className="form-label">
                    Phone (10 digits)
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      pattern="\d{10}"
                      placeholder="9876543210"
                    />
                  </label>
                </>
              )}

              <label className="form-label">
                Email Address
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="patient@medislot.com"
                />
              </label>

              <label className="form-label">
                Password
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  placeholder="••••••••"
                />
              </label>

              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting
                  ? 'Please wait…'
                  : isRegister
                  ? 'Create Account →'
                  : 'Sign In →'}
              </button>
            </form>

            <div className="demo-strip">
              <strong>Demo Accounts:</strong> Patient `patient@medislot.com` /
              `Patient@123` · Doctor `doctor@medislot.com` / `Doctor@123`
            </div>
          </div>
        </div>
      </section>

      {/* Pill Search Bar */}
      <div className="search-bar-shell">
        <div className="search-field">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#063d23" strokeWidth="2">
            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
            <path d="M8 15v1a6 6 0 0 0 6 6 6 6 0 0 0 6-6v-4" />
            <circle cx="20" cy="10" r="2" />
          </svg>
          <div style={{ width: '100%' }}>
            <span className="search-field-label">Speciality</span>
            <select
              value={selectedSpeciality}
              onChange={(e) => setSelectedSpeciality(e.target.value)}
            >
              <option value="">All specialities ({doctors.length})</option>
              {SPECIALITIES.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="search-field">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#063d23" strokeWidth="2">
            <path d="M15 10l4.55-2.28A1 1 0 0 1 21 8.62v6.76a1 1 0 0 1-1.45.9L15 14" />
            <rect x="3" y="6" width="12" height="12" rx="2" />
          </svg>
          <div style={{ width: '100%' }}>
            <span className="search-field-label">Visit Mode</span>
            <select
              value={visitMode}
              onChange={(e) => setVisitMode(e.target.value)}
            >
              <option value="in-person">In-Person Clinic</option>
              <option value="video">Video Visit (20% Off)</option>
            </select>
          </div>
        </div>

        <div className="search-field">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#063d23" strokeWidth="2">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <div style={{ width: '100%' }}>
            <span className="search-field-label">Date</span>
            <input
              type="date"
              value={searchDate}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setSearchDate(e.target.value)}
            />
          </div>
        </div>

        <button type="button" className="btn-emerald-pill" onClick={handleSearchClick}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          Search doctors ({filteredPreviewDoctors.length})
        </button>
      </div>

      {/* Specialities Row */}
      <section id="specialities" className="specialities-row">
        {SPECIALITIES.map((spec) => {
          const isSelected = selectedSpeciality === spec.name;
          const matchingCount = doctors.filter(
            (d) => d.specialization === spec.name && d.isAvailable
          ).length;

          return (
            <div
              key={spec.name}
              className={isSelected ? 'speciality-card selected' : 'speciality-card'}
              onClick={() =>
                setSelectedSpeciality(isSelected ? '' : spec.name)
              }
            >
              <div className="speciality-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
                </svg>
              </div>
              <div>
                <strong>{spec.name}</strong>
                <span>
                  {doctors.length > 0
                    ? `${matchingCount} available now`
                    : spec.desc}
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* How MediSlot Works */}
      <section id="how-it-works" className="how-section">
        <h2>How MediSlot works</h2>
        <p className="muted-text">
          Three fast steps from choosing a specialist to walking into your consultation.
        </p>

        <div className="how-grid">
          <div className="how-step">
            <div className="step-badge">1</div>
            <h3>Pick Specialist &amp; Mode</h3>
            <p>
              Browse cached clinic specialists instantly and choose an in-person or 20%
              discounted video visit.
            </p>
          </div>
          <div className="how-step">
            <div className="step-badge">2</div>
            <h3>Lock Your 30-Min Slot</h3>
            <p>
              Real-time clash detection guarantees no two patients can ever book the same
              doctor and time slot.
            </p>
          </div>
          <div className="how-step">
            <div className="step-badge">3</div>
            <h3>Track Status Live</h3>
            <p>
              Follow your visit from booked to checked-in, in-consultation, and completed
              with instant SMS reminders.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
