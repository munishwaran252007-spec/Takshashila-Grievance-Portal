const STATUS_CLASS_MAP = {
  Pending: 'badge-status-pending',
  'In Progress': 'badge-status-progress',
  Resolved: 'badge-status-resolved',
  Rejected: 'badge-status-rejected',
};

const PRIORITY_CLASS_MAP = {
  Low: 'badge-priority-low',
  Medium: 'badge-priority-medium',
  High: 'badge-priority-high',
  Urgent: 'badge-priority-urgent',
};

export const StatusBadge = ({ status }) => {
  const cls = STATUS_CLASS_MAP[status] || 'badge-status-pending';
  return <span className={`portal-badge ${cls}`}>{status}</span>;
};

export const PriorityBadge = ({ priority }) => {
  const cls = PRIORITY_CLASS_MAP[priority] || 'badge-priority-medium';
  return <span className={`portal-badge ${cls}`}>{priority}</span>;
};

export const formatDate = (dateValue, includeTime = false) => {
  if (!dateValue) return '—';
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return '—';

  const options = {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  };

  if (includeTime) {
    options.hour = '2-digit';
    options.minute = '2-digit';
  }

  return date.toLocaleString('en-IN', options);
};
