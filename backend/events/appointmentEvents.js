const EventEmitter = require('events');

/**
 * Application-wide event bus for appointment lifecycle events.
 * Decouples side effects (such as sending reminders) from HTTP response handlers.
 */
class AppointmentEvents extends EventEmitter {}

// Export a single shared instance so emitters and listeners share the same bus
module.exports = new AppointmentEvents();
