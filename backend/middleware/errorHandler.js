const mapDbError = require('../utils/mapDbError');

/**
 * Global error-handling middleware registered last in the Express pipeline.
 * Maps Mongoose/MongoDB errors using mapDbError, respects explicit err.statusCode
 * values from services/controllers, falls back to 500 for unexpected errors,
 * and always returns { success: false, message } without leaking stack traces.
 */
function errorHandler(err, req, res, next) {
  const mapped = mapDbError(err);
  const status = err.statusCode || mapped.status || 500;
  const message = mapped.message || err.message || 'Internal server error';

  if (status >= 500) {
    console.error(`[ERROR] ${err.message}`);
  }

  return res.status(status).json({
    success: false,
    message,
  });
}

module.exports = errorHandler;
