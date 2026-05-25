const { verifyToken } = require('../lib/jwt');
const { HttpError } = require('./errorHandler');

function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'AUTH_REQUIRED', 'Требуется авторизация'));
  }
  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, role: payload.role, username: payload.username };
    next();
  } catch (e) {
    next(new HttpError(401, 'AUTH_INVALID', 'Невалидный или истёкший токен'));
  }
}

module.exports = { authMiddleware };
