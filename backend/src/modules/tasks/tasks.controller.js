const service = require('./tasks.service');

async function list(req, res, next) {
  try {
    const tasks = await service.list(req.query);
    res.json({ tasks });
  } catch (e) { next(e); }
}

async function getById(req, res, next) {
  try {
    const task = await service.getById(Number(req.params.id));
    res.json({ task });
  } catch (e) { next(e); }
}

async function create(req, res, next) {
  try {
    const task = await service.create(req.body, req.user.id);
    res.status(201).json({ task });
  } catch (e) { next(e); }
}

async function update(req, res, next) {
  try {
    const task = await service.update(Number(req.params.id), req.body, req.user);
    res.json({ task });
  } catch (e) { next(e); }
}

async function remove(req, res, next) {
  try {
    await service.remove(Number(req.params.id));
    res.json({ ok: true });
  } catch (e) { next(e); }
}

module.exports = { list, getById, create, update, remove };
