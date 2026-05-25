const bcrypt = require('bcryptjs');
const env = require('../../config/env');

async function upsertUser(knex, { email, username, full_name, password, role }) {
  const password_hash = await bcrypt.hash(password, 10);
  const existing = await knex('users').where({ email }).first();
  if (existing) return existing.id;
  const [row] = await knex('users')
    .insert({ email, username, full_name, password_hash, role })
    .returning('id');
  return row.id;
}

exports.seed = async function (knex) {
  const adminId = await upsertUser(knex, {
    email: env.ADMIN_EMAIL,
    username: env.ADMIN_USERNAME,
    full_name: 'Администратор',
    password: env.ADMIN_PASSWORD,
    role: 'admin',
  });

  if (!env.SEED_DEMO_USERS) return;

  const managerId = await upsertUser(knex, {
    email: 'manager@example.com',
    username: 'manager',
    full_name: 'Менеджер Менеджеров',
    password: 'manager123',
    role: 'manager',
  });

  const executorId = await upsertUser(knex, {
    email: 'executor@example.com',
    username: 'executor',
    full_name: 'Исполнитель Исполнителев',
    password: 'executor123',
    role: 'executor',
  });

  const tasksCount = await knex('tasks').count('* as c').first();
  if (Number(tasksCount.c) > 0) return;

  await knex('tasks').insert([
    {
      title: 'Проверить страницу логина',
      description: 'Проверить валидацию email и пароля, обработку ошибок.',
      status: 'new',
      priority: 'high',
      assignee_id: executorId,
      created_by: adminId,
    },
    {
      title: 'Описать тест-кейсы для восстановления пароля',
      description: 'Сценарии успеха и негативные кейсы.',
      status: 'in_progress',
      priority: 'medium',
      assignee_id: managerId,
      created_by: adminId,
    },
    {
      title: 'Регрессионный прогон CRUD задач',
      description: 'Все статусы, фильтры, удаление.',
      status: 'review',
      priority: 'low',
      assignee_id: null,
      created_by: adminId,
    },
  ]);
};
