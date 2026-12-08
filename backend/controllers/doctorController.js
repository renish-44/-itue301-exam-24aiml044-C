const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Lists all clinic doctors.
 * Kept intentionally direct without caching here (caching is added in Task 5).
 */
const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find().sort({ name: 1 });
  return res.status(200).json({
    success: true,
    data: doctors,
  });
});

/**
 * Toggles a doctor's isAvailable flag by ID.
 * Returns 404 if no matching doctor exists.
 */
const toggleAvailability = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    });
  }

  doctor.isAvailable = !doctor.isAvailable;
  await doctor.save();

  return res.status(200).json({
    success: true,
    data: doctor,
  });
});

module.exports = {
  getDoctors,
  toggleAvailability,
};
