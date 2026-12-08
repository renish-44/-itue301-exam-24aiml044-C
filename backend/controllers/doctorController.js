const Doctor = require('../models/Doctor');
const asyncHandler = require('../utils/asyncHandler');
const cache = require('../utils/cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

/**
 * Lists all clinic doctors using an in-memory cache (TTL 60s).
 * Sets X-Cache to HIT when served from cache, or MISS after querying MongoDB.
 */
const getDoctors = asyncHandler(async (req, res) => {
  const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
  if (cachedDoctors !== undefined) {
    res.set('X-Cache', 'HIT');
    return res.status(200).json({
      success: true,
      data: cachedDoctors,
    });
  }

  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set(DOCTORS_CACHE_KEY, doctors);
  res.set('X-Cache', 'MISS');

  return res.status(200).json({
    success: true,
    data: doctors,
  });
});

/**
 * Toggles a doctor's isAvailable flag by ID and invalidates the doctors cache
 * so the next GET /api/v1/doctors fetches fresh availability from MongoDB.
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
  cache.del(DOCTORS_CACHE_KEY);

  return res.status(200).json({
    success: true,
    data: doctor,
  });
});

module.exports = {
  getDoctors,
  toggleAvailability,
};
