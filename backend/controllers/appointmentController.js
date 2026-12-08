const appointmentService = require('../services/appointmentService');
const asyncHandler = require('../utils/asyncHandler');
const appointmentEvents = require('../events/appointmentEvents');

/**
 * Books a new appointment for the authenticated patient using appointmentService,
 * emits an 'appointment-booked' event for async reminder processing, and responds
 * immediately with 201 without awaiting the listener.
 */
const createAppointment = asyncHandler(async (req, res) => {
  const appointment = await appointmentService.bookAppointment(req.user.id, req.body);

  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: appointment.doctorId ? appointment.doctorId.name : undefined,
    date: appointment.date,
    timeSlot: appointment.timeSlot,
  });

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
