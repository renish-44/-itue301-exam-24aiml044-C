/**
 * Wraps an async Express route handler/controller and forwards any rejected promise
 * to Express's next(err) so errors always reach the global errorHandler middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
