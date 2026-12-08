const mongoose = require('mongoose');
const { ALLOWED_SLOTS } = require('../utils/constants');

/**
 * Request body validation middleware for creating appointments.
 * Validates doctorId ObjectId format, ensures the date is valid and not in the past
 * (comparing at the UTC day level so today's date is allowed), checks timeSlot
 * against ALLOWED_SLOTS, and validates optional visitType before any DB query runs.
 */
function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid doctorId is required.',
    });
  }

  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date is required.',
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date format.',
    });
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const appointmentDayUtc = Date.UTC(
    parsedDate.getUTCFullYear(),
    parsedDate.getUTCMonth(),
    parsedDate.getUTCDate()
  );

  if (appointmentDayUtc < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `timeSlot must be one of: ${ALLOWED_SLOTS.join(', ')}`,
    });
  }

  if (visitType !== undefined && !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "visitType must be either 'in-person' or 'video'.",
    });
  }

  return next();
}

module.exports = validateAppointment;
