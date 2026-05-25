const service = require('./users.service');
const { HttpError } = require('../../middleware/errorHandler');

async function list(req, res, next) {
  try {
    const users = await service.list(req.query);
    res.json({ users });
  } catch (e) { next(e); }
}

async function getById(req, res, next) {
  try {
    const user = await service.getById(Number(req.params.id));
    res.json({ user });
  } catch (e) { next(e); }
}

async function create(req, res, next) {
  try {
    const user = await service.create(req.body);
    res.status(201).json({ user });
  } catch (e) { next(e); }
}

async function update(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (req.user.role !== 'admin' && req.user.id !== id) {
      throw new HttpError(403, 'FORBIDDEN', 'Можно править только свой профиль');
    }
    const user = await service.update(id, req.body);
    res.json({ user });
  } catch (e) { next(e); }
}

async function changeRole(req, res, next) {
  try {
    const id = Number(req.params.id);
    const user = await service.changeRole(id, req.body.role, req.user.id);
    res.json({ user });
  } catch (e) { next(e); }
}

async function remove(req, res, next) {
  try {
    await service.remove(Number(req.params.id), req.user.id);
    res.json({ ok: true });
  } catch (e) { next(e); }
}

module.exports = { list, getById, create, update, changeRole, remove };
