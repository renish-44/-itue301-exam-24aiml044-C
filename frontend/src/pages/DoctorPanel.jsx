/**
 * Doctor management panel (lazy-loaded and protected for role='doctor').
 */
function DoctorPanel() {
  return (
    <section className="page-container">
      <div className="panel">
        <h1>Doctor Panel</h1>
        <p className="subtitle">
          Manage your clinic availability and advance patient consultation statuses.
        </p>

        <div className="placeholder-box">
          <h2>Appointment Status Updates</h2>
          <p>
            Select a patient appointment to transition its status along{' '}
            <code>booked → checked-in → in-consultation → completed</code>.
          </p>
        </div>
      </div>
    </section>
  );
}

export default DoctorPanel;
