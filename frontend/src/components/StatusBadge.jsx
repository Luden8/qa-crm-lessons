import { STATUS_LABEL, PRIORITY_LABEL } from '../utils/format';

export function StatusBadge({ status }) {
  return <span className={`badge status-${status}`}>{STATUS_LABEL[status] || status}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge priority-${priority}`}>{PRIORITY_LABEL[priority] || priority}</span>;
}
