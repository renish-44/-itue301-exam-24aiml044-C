/**
 * Role-based access control (RBAC) middleware factory.
 * Accepts one or more permitted roles and rejects requests with HTTP 403
 * if the authenticated user's role (set by authGuard) is not allowed.
 */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to perform this action.',
      });
    }
    return next();
  };
}

module.exports = authorize;
