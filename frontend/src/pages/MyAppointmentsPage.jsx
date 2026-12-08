import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

/**
 * Displays the logged-in patient's appointments fetched from GET /appointments/my
 * with client-side status/visitType filtering and single-item cancellation updates.
 */
function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    async function fetchAppointments() {
      setLoading(true);
      setError('');

      try {
        const res = await client.get('/appointments/my', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!ignore) {
          setAppointments(res.data.data || []);
        }
      } catch (err) {
        if (ignore) return;
        // Clear stale credentials and redirect to login when the JWT is expired or invalid
        if (err.response?.status === 401) {
          logout();
          navigate('/');
          return;
        }
        setError('Unable to load your appointments. Please try again.');
      } finally {
        // Always clear loading regardless of success or error so UI never gets stuck
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();
    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  // Combine status and visit-type filters purely on the already-fetched array (no API call)
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  // Cancel a booked appointment and replace only that item in state without re-fetching
  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    setError('');
    try {
      const res = await client.patch(
        `/appointments/${target._id}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data.data;

      setAppointments((prev) =>
        prev.map((a) =>
          a._id === target._id
            ? {
                ...updated,
                doctorId:
                  typeof updated.doctorId === 'object' && updated.doctorId !== null
                    ? updated.doctorId
                    : a.doctorId,
              }
            : a
        )
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(
        err.response?.data?.message || 'Unable to cancel appointment. Please try again.'
      );
    }
  };

  return (
    <section className="page-container">
      <h1>My Appointments</h1>

      <div className="filters-bar">
        <label className="filter-field">
          <span>Status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-field">
          <span>Visit Type</span>
          <select
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p className="subtitle">Loading your appointments...</p>}
      {error && <div className="alert-error">{error}</div>}

      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="subtitle">No appointments match the selected filters.</p>
      )}

      {!loading && filteredAppointments.length > 0 && (
        <div className="card-grid">
          {filteredAppointments.map((a) => (
            <AppointmentCard
              key={a._id || a.appointmentNo}
              appointmentNo={a.appointmentNo}
              doctorName={a.doctorId?.name || 'Unknown Doctor'}
              date={a.date}
              timeSlot={a.timeSlot}
              visitType={a.visitType}
              status={a.status}
              fee={a.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
