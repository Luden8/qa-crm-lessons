const { HttpError } = require('./errorHandler');

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new HttpError(401, 'AUTH_REQUIRED', 'Требуется авторизация'));
    if (!roles.includes(req.user.role)) {
      return next(new HttpError(403, 'FORBIDDEN', 'Недостаточно прав'));
    }
    next();
  };
}

module.exports = { requireRole };
