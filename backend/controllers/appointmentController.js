const appointmentService = require('../services/appointmentService');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Books a new appointment for the authenticated patient using appointmentService.
 */
const createAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.bookAppointment(req.user.id, req.body);
  return res.status(201).json({
    success: true,
    data: appointment,
  });
});

/**
 * Returns all appointments belonging to the authenticated patient.
 */
const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await appointmentService.getMyAppointments(req.user.id);
  return res.status(200).json({
    success: true,
    data: appointments,
  });
});

/**
 * Cancels an appointment owned by the authenticated user.
 */
const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.cancelAppointment(
    req.params.id,
    req.user.id
  );
  return res.status(200).json({
    success: true,
    data: appointment,
  });
});

/**
 * Advances an appointment's clinical status one step forward in STATUS_FLOW.
 */
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body || {};
  const appointment = await appointmentService.advanceStatus(req.params.id, status);
  return res.status(200).json({
    success: true,
    data: appointment,
  });
});

module.exports = {
  createAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
