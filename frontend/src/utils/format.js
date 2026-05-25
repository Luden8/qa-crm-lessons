export const ROLE_LABEL = {
  admin: 'Админ',
  manager: 'Менеджер',
  executor: 'Исполнитель',
};

export const STATUS_LABEL = {
  new: 'Новая',
  in_progress: 'В работе',
  review: 'На ревью',
  done: 'Готово',
};

export const PRIORITY_LABEL = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export function formatDate(s) {
  if (!s) return '';
  const d = new Date(s);
  return d.toLocaleString('ru-RU');
}
