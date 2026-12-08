/**
 * Maps Mongoose and MongoDB driver errors to normalized HTTP { status, message } objects.
 * Used by the global error handler so database-specific error shapes are translated cleanly
 * into client-friendly HTTP responses.
 */
function mapDbError(err) {
  // Handle schema validation failures by collecting every field's error message
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors || {}).map((item) => item.message);
    return {
      status: 400,
      message: messages.join(', ') || 'Validation error',
    };
  }

  // Handle MongoDB unique index violations (e.g., duplicate email or concurrent slot clash)
  if (err.code === 11000) {
    if (err.keyPattern && err.keyPattern.doctorId && err.keyPattern.timeSlot) {
      return {
        status: 409,
        message: 'This slot is already booked',
      };
    }

    const duplicateField = err.keyPattern
      ? Object.keys(err.keyPattern)[0]
      : err.keyValue
        ? Object.keys(err.keyValue)[0]
        : null;

    if (duplicateField === 'email') {
      return {
        status: 409,
        message: 'Email already registered',
      };
    }

    return {
      status: 409,
      message: duplicateField
        ? `${duplicateField} already exists`
        : 'Duplicate key error',
    };
  }

  // Handle malformed MongoDB ObjectIds passed in route params or body fields
  if (err.name === 'CastError') {
    return {
      status: 400,
      message: 'Invalid id',
    };
  }

  return {
    status: err.statusCode || 500,
    message: err.message || 'Internal server error',
  };
}

module.exports = mapDbError;
