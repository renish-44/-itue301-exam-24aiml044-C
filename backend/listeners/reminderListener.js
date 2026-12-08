const appointmentEvents = require('../events/appointmentEvents');

/**
 * Asynchronous listener for 'appointment-booked' events.
 * Logs start timestamp, waits 2 seconds to simulate an SMS dispatch without blocking
 * the HTTP response, and logs completion. Any error is caught so it never crashes
 * the Node.js process.
 */
appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
  try {
    console.log(`[REMINDER] start ${appointmentNo} ${new Date().toISOString()}`);

    // Simulate non-blocking async SMS gateway latency (2 seconds)
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(`[REMINDER] done ${appointmentNo} ${new Date().toISOString()}`);
  } catch (error) {
    console.error(`[REMINDER] failed for ${appointmentNo}: ${error.message}`);
  }
});
