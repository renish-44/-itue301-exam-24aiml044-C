import AppointmentCard from '../components/AppointmentCard';

// Placeholder sample appointment for Task 1 visual testing ONLY; will be replaced
// with live GET /api/v1/appointments/my data in Task 2.
const SAMPLE_APPOINTMENT = {
  appointmentNo: 'MS1796719619403001',
  doctorName: 'Dr. Ananya Sharma',
  date: '2026-12-20T00:00:00.000Z',
  timeSlot: '10:00',
  visitType: 'video',
  status: 'booked',
  fee: 960,
};

/**
 * Patient appointments page placeholder (renders one sample AppointmentCard in Task 1).
 */
function MyAppointmentsPage() {
  const handleSampleCancel = (apptNo) => {
    // Placeholder handler until Task 2 wires PATCH /appointments/:id/cancel
    console.log(`Cancel requested for ${apptNo}`);
  };

  return (
    <section className="page-container">
      <h1>My Appointments</h1>
      <p className="subtitle">
        Sample preview card (live API integration will be wired in Task 2).
      </p>

      <div className="card-grid">
        <AppointmentCard
          appointmentNo={SAMPLE_APPOINTMENT.appointmentNo}
          doctorName={SAMPLE_APPOINTMENT.doctorName}
          date={SAMPLE_APPOINTMENT.date}
          timeSlot={SAMPLE_APPOINTMENT.timeSlot}
          visitType={SAMPLE_APPOINTMENT.visitType}
          status={SAMPLE_APPOINTMENT.status}
          fee={SAMPLE_APPOINTMENT.fee}
          onCancel={handleSampleCancel}
        />
      </div>
    </section>
  );
}

export default MyAppointmentsPage;
