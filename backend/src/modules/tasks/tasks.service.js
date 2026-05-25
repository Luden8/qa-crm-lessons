const db = require('../../config/db');
const { HttpError } = require('../../middleware/errorHandler');

async function list({ status, priority, assignee_id, search }) {
  const q = db('tasks').select('*').orderBy('id', 'desc');
  if (status) q.where({ status });
  if (priority) q.where({ priority });
  if (assignee_id) q.where({ assignee_id });
  if (search) {
    const like = `%${search.toLowerCase()}%`;
    q.where((b) => {
      b.whereRaw('LOWER(title) LIKE ?', [like])
        .orWhereRaw('LOWER(COALESCE(description, \'\')) LIKE ?', [like]);
    });
  }
  return q;
}

async function getById(id) {
  const task = await db('tasks').where({ id }).first();
  if (!task) throw new HttpError(404, 'TASK_NOT_FOUND', 'Задача не найдена');
  return task;
}

async function ensureAssigneeExists(assignee_id) {
  if (!assignee_id) return;
  const user = await db('users').where({ id: assignee_id }).first();
  if (!user) throw new HttpError(400, 'ASSIGNEE_NOT_FOUND', 'Указанный исполнитель не найден');
}

async function create(data, actorId) {
  await ensureAssigneeExists(data.assignee_id);
  const [row] = await db('tasks').insert({ ...data, created_by: actorId }).returning('*');
  return row;
}

async function update(id, patch, actor) {
  const task = await getById(id);

  if (actor.role === 'executor') {
    if (task.assignee_id !== actor.id) {
      throw new HttpError(403, 'FORBIDDEN', 'Исполнитель может редактировать только назначенные ему задачи');
    }
    const allowedKeys = Object.keys(patch);
    if (allowedKeys.some((k) => k !== 'status')) {
      throw new HttpError(403, 'FORBIDDEN', 'Исполнитель может менять только status');
    }
  }

  if (patch.assignee_id !== undefined) {
    await ensureAssigneeExists(patch.assignee_id);
  }
  const [row] = await db('tasks').where({ id }).update(patch).returning('*');
  return row;
}

async function remove(id) {
  const task = await getById(id);
  await db('tasks').where({ id: task.id }).delete();
}

module.exports = { list, getById, create, update, remove };
