const db = require('../../config/db');
const { hashPassword } = require('../../lib/password');
const { HttpError } = require('../../middleware/errorHandler');
const { PUBLIC_USER_FIELDS } = require('../auth/auth.service');

async function list({ role, search }) {
  const q = db('users').select(PUBLIC_USER_FIELDS).orderBy('id', 'asc');
  if (role) q.where({ role });
  if (search) {
    const like = `%${search.toLowerCase()}%`;
    q.where((b) => {
      b.whereRaw('LOWER(email) LIKE ?', [like])
        .orWhereRaw('LOWER(username) LIKE ?', [like])
        .orWhereRaw('LOWER(COALESCE(full_name, \'\')) LIKE ?', [like]);
    });
  }
  return q;
}

async function getById(id) {
  const user = await db('users').select(PUBLIC_USER_FIELDS).where({ id }).first();
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
  const tasks = await db('tasks').where({ assignee_id: id }).orderBy('id', 'desc');
  return { ...user, tasks };
}

async function create({ email, username, full_name, password, role }) {
  const exists = await db('users').where({ email }).orWhere({ username }).first();
  if (exists) throw new HttpError(409, 'USER_EXISTS', 'Пользователь с таким email или username уже существует');
  const password_hash = await hashPassword(password);
  const [row] = await db('users')
    .insert({ email, username, full_name: full_name || null, password_hash, role })
    .returning(PUBLIC_USER_FIELDS);
  return row;
}

async function update(id, patch) {
  const user = await db('users').where({ id }).first();
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
  if (patch.email && patch.email !== user.email) {
    const exists = await db('users').where({ email: patch.email }).whereNot({ id }).first();
    if (exists) throw new HttpError(409, 'EMAIL_TAKEN', 'Email уже занят');
  }
  if (patch.username && patch.username !== user.username) {
    const exists = await db('users').where({ username: patch.username }).whereNot({ id }).first();
    if (exists) throw new HttpError(409, 'USERNAME_TAKEN', 'Username уже занят');
  }
  const [row] = await db('users').where({ id }).update(patch).returning(PUBLIC_USER_FIELDS);
  return row;
}

async function changeRole(id, role, actorId) {
  const user = await db('users').where({ id }).first();
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
  if (user.role === 'admin' && role !== 'admin' && id === actorId) {
    const otherAdmins = await db('users').where({ role: 'admin' }).whereNot({ id }).count('* as c').first();
    if (Number(otherAdmins.c) === 0) {
      throw new HttpError(400, 'LAST_ADMIN', 'Нельзя понизить себя — вы единственный администратор');
    }
  }
  const [row] = await db('users').where({ id }).update({ role }).returning(PUBLIC_USER_FIELDS);
  return row;
}

async function remove(id, actorId) {
  if (id === actorId) throw new HttpError(400, 'SELF_DELETE', 'Нельзя удалить самого себя');
  const user = await db('users').where({ id }).first();
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
  await db('users').where({ id }).delete();
}

module.exports = { list, getById, create, update, changeRole, remove };
