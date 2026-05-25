const service = require('./auth.service');

async function register(req, res, next) {
  try {
    const result = await service.register(req.body);
    res.status(201).json(result);
  } catch (e) { next(e); }
}

async function login(req, res, next) {
  try {
    const result = await service.login(req.body);
    res.json(result);
  } catch (e) { next(e); }
}

async function me(req, res, next) {
  try {
    const user = await service.getMe(req.user.id);
    res.json({ user });
  } catch (e) { next(e); }
}

async function forgotPassword(req, res, next) {
  try {
    await service.forgotPassword(req.body);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

async function resetPassword(req, res, next) {
  try {
    await service.resetPassword(req.body);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

function logout(req, res) {
  res.json({ ok: true });
}

module.exports = { register, login, me, forgotPassword, resetPassword, logout };
