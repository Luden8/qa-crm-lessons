const crypto = require('crypto');
const db = require('../../config/db');
const env = require('../../config/env');
const { hashPassword, verifyPassword } = require('../../lib/password');
const { signToken } = require('../../lib/jwt');
const { sendPasswordResetEmail } = require('../../lib/mailer');
const { HttpError } = require('../../middleware/errorHandler');
const logger = require('../../lib/logger');

const PUBLIC_USER_FIELDS = ['id', 'email', 'username', 'full_name', 'role', 'created_at', 'updated_at'];

function toPublicUser(row) {
  if (!row) return null;
  const { password_hash, ...rest } = row;
  return rest;
}

async function register({ email, username, full_name, password }) {
  const existing = await db('users').where({ email }).orWhere({ username }).first();
  if (existing) {
    throw new HttpError(409, 'USER_EXISTS', 'Пользователь с таким email или username уже существует');
  }
  const password_hash = await hashPassword(password);
  const [row] = await db('users')
    .insert({ email, username, full_name: full_name || null, password_hash, role: 'executor' })
    .returning(PUBLIC_USER_FIELDS);
  const token = signToken(row);
  return { user: toPublicUser(row), token };
}

async function login({ login, password }) {
  const user = await db('users').where({ email: login }).orWhere({ username: login }).first();
  if (!user) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Неверный логин или пароль');
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) throw new HttpError(401, 'INVALID_CREDENTIALS', 'Неверный логин или пароль');
  const token = signToken(user);
  return { user: toPublicUser(user), token };
}

async function getMe(userId) {
  const user = await db('users').select(PUBLIC_USER_FIELDS).where({ id: userId }).first();
  if (!user) throw new HttpError(404, 'USER_NOT_FOUND', 'Пользователь не найден');
  return user;
}

function sha256(input) {
  return crypto.createHash('sha256').update(input).digest('hex');
}

async function forgotPassword({ email }) {
  const user = await db('users').where({ email }).first();
  if (!user) {
    logger.log(`forgot-password: email ${email} не найден, тихо игнорирую`);
    return;
  }
  const rawToken = crypto.randomBytes(32).toString('hex');
  const token_hash = sha256(rawToken);
  const expires_at = new Date(Date.now() + 60 * 60 * 1000);

  await db('password_reset_tokens').insert({ user_id: user.id, token_hash, expires_at });

  const link = `${env.FRONTEND_URL}/reset-password?token=${rawToken}`;
  await sendPasswordResetEmail(user.email, link);
}

async function resetPassword({ token, password }) {
  const token_hash = sha256(token);
  const row = await db('password_reset_tokens').where({ token_hash }).first();
  if (!row) throw new HttpError(400, 'TOKEN_INVALID', 'Токен невалиден');
  if (row.used_at) throw new HttpError(400, 'TOKEN_USED', 'Токен уже использован');
  if (new Date(row.expires_at).getTime() < Date.now()) {
    throw new HttpError(400, 'TOKEN_EXPIRED', 'Срок действия токена истёк');
  }

  const password_hash = await hashPassword(password);
  await db.transaction(async (trx) => {
    await trx('users').where({ id: row.user_id }).update({ password_hash });
    await trx('password_reset_tokens').where({ id: row.id }).update({ used_at: trx.fn.now() });
  });
}

module.exports = {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  toPublicUser,
  PUBLIC_USER_FIELDS,
};
