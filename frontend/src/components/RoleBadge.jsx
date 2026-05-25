import { ROLE_LABEL } from '../utils/format';

export function RoleBadge({ role }) {
  return <span className={`badge role-${role}`}>{ROLE_LABEL[role] || role}</span>;
}
