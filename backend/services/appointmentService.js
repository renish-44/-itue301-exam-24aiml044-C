const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { STATUS_FLOW } = require('../utils/constants');

/**
 * Creates an Error object augmented with an HTTP statusCode property.
 * Keeps the service layer decoupled from Express while communicating exact HTTP statuses.
 */
function createServiceError(statusCode, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

/**
 * Calculates the final consultation fee on the server based on visit type.
 * Video consultations receive a 20% discount (rounded to the nearest integer)
 * so clients cannot tamper with pricing.
 */
function calculateFee(consultationFee, visitType) {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
}

/**
 * Normalizes a date string or Date object to midnight UTC (00:00:00.000Z).
 * Ensures same-day bookings from different timezones or timestamps compare equal
 * during slot clash checks.
 */
function normalizeDate(dateString) {
  if (!dateString) {
    throw createServiceError(400, 'Appointment date is required');
  }

  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    throw createServiceError(400, 'Invalid appointment date');
  }

  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 0, 0, 0, 0)
  );
}

/**
 * Generates a unique-looking human-readable appointment reference number.
 * Combines the 'MS' prefix, current epoch milliseconds, and 3 random digits.
 */
function generateAppointmentNo() {
  const randomDigits = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `MS${Date.now()}${randomDigits}`;
}

/**
 * Books a new appointment for a patient after verifying doctor availability,
 * preventing double-booking on the same slot, and computing the fee server-side.
 */
async function bookAppointment(patientId, body) {
  const { doctorId, date, timeSlot, visitType } = body || {};

  if (!doctorId) {
    throw createServiceError(400, 'Doctor ID is required');
  }

  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    throw createServiceError(
      400,
      !doctor ? 'Doctor not found' : 'Doctor is currently unavailable'
    );
  }

  const normalizedDate = normalizeDate(date);

  // Exclude cancelled appointments so previously cancelled slots can be re-booked
  const existingBooking = await Appointment.findOne({
    doctorId,
    date: normalizedDate,
    timeSlot,
    status: { $ne: 'cancelled' },
  });

  if (existingBooking) {
    throw createServiceError(409, 'This slot is already booked');
  }

  const resolvedVisitType = visitType || 'in-person';
  const fee = calculateFee(doctor.consultationFee, resolvedVisitType);

  const appointment = await Appointment.create({
    appointmentNo: generateAppointmentNo(),
    patientId,
    doctorId,
    date: normalizedDate,
    timeSlot,
    visitType: resolvedVisitType,
    fee,
  });

  return appointment.populate('doctorId', 'name specialization');
}

/**
 * Cancels an existing appointment if it exists, belongs to the requesting patient,
 * and is still in the 'booked' state, freeing the slot for future bookings.
 */
async function cancelAppointment(appointmentId, userId) {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw createServiceError(404, 'Appointment not found');
  }

  if (appointment.patientId.toString() !== userId.toString()) {
    throw createServiceError(403, 'You are not authorized to cancel this appointment');
  }

  if (appointment.status !== 'booked') {
    throw createServiceError(400, 'Only booked appointments can be cancelled');
  }

  appointment.status = 'cancelled';
  await appointment.save();
  return appointment;
}

/**
 * Advances an appointment's clinical status strictly one step forward along
 * booked -> checked-in -> in-consultation -> completed, rejecting skipped,
 * backward, or repeated transitions.
 */
async function advanceStatus(appointmentId, newStatus) {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw createServiceError(404, 'Appointment not found');
  }

  const currentIndex = STATUS_FLOW.indexOf(appointment.status);
  const nextIndex = STATUS_FLOW.indexOf(newStatus);

  if (currentIndex === -1 || nextIndex === -1 || nextIndex !== currentIndex + 1) {
    throw createServiceError(
      400,
      `Invalid status transition from '${appointment.status}' to '${newStatus}'`
    );
  }

  appointment.status = newStatus;
  await appointment.save();
  return appointment;
}

/**
 * Retrieves all appointments belonging to a specific patient, sorted newest-first,
 * with basic doctor details populated for display.
 */
async function getMyAppointments(userId) {
  return Appointment.find({ patientId: userId })
    .sort({ date: -1 })
    .populate('doctorId', 'name specialization');
}

module.exports = {
  calculateFee,
  normalizeDate,
  generateAppointmentNo,
  bookAppointment,
  cancelAppointment,
  advanceStatus,
  getMyAppointments,
};
