/**
 * Catch-all 404 middleware for unmatched routes.
 * Registered after all API routes so any unknown endpoint receives a uniform
 * JSON response instead of Express's default HTML 404 page.
 */
function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: 'Route not found',
  });
}

module.exports = notFound;
