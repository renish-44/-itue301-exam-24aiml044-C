import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';

const ALLOWED_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

/**
 * Appointment booking form with controlled inputs.
 * Loads doctors from GET /doctors, derives payable fee during render,
 * and submits bookings to POST /appointments (without sending fee).
 */
function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');

  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;
    async function fetchDoctors() {
      try {
        const res = await client.get('/doctors');
        if (!ignore) {
          setDoctors(res.data.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setLoadError(err.response?.data?.message || 'Failed to load doctors.');
        }
      }
    }
    fetchDoctors();
    return () => {
      ignore = true;
    };
  }, []);

  // Derive payable fee during render so it stays in sync with selected doctor & visitType
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const fee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSuccessMessage('');
    setSubmitting(true);

    try {
      // Send only doctorId, date, timeSlot, visitType; fee is computed server-side
      const res = await client.post(
        '/appointments',
        { doctorId, date, timeSlot, visitType },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const created = res.data.data;
      setSuccessMessage(`Booked! Appointment No: ${created.appointmentNo}`);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setSubmitError(
        err.response?.data?.message || 'Failed to book appointment. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-container narrow">
      <div className="panel">
        <h1>Book Appointment</h1>
        {loadError && <div className="alert-error">{loadError}</div>}
        {submitError && <div className="alert-error">{submitError}</div>}
        {successMessage && <div className="alert-success">{successMessage}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="field">
            <span>Doctor</span>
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

          <label className="field">
            <span>Date</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="field">
            <span>Time Slot</span>
            <select
              value={timeSlot}
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              {ALLOWED_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Visit Type</span>
            <select
              value={visitType}
              onChange={(e) => setVisitType(e.target.value)}
            >
              <option value="in-person">In-Person</option>
              <option value="video">Video (20% off)</option>
            </select>
          </label>

          <div className="fee-banner">Payable fee: ₹{fee}</div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book Appointment'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
