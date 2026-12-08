import { useEffect, useState } from 'react';
import client from '../api/client';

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
 * Loads doctors from GET /doctors and derives the payable fee directly during
 * render instead of storing duplicate derived state.
 */
function BookAppointmentPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(ALLOWED_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');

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

  // Derive payable fee during render so it is always in sync with selected doctor & visitType
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const fee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Wire POST /api/v1/appointments submission in Task 2
    setNotice('Booking submission will be wired in Task 2.');
  };

  return (
    <section className="page-container narrow">
      <div className="panel">
        <h1>Book Appointment</h1>
        {loadError && <div className="alert-error">{loadError}</div>}
        {notice && <div className="alert-info">{notice}</div>}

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

          <button type="submit" className="btn btn-primary">
            Book Appointment
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
