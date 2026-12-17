import { STATUS_LABEL, type Priority, type Status } from '@/lib/types';

const statusColors: Record<Status, string> = {
  open: 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200',
  in_progress: 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200',
  resolved: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200',
  closed: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
};
const priorityColors: Record<Priority, string> = {
  low: 'text-slate-600 dark:text-slate-300',
  medium: 'text-indigo-700 dark:text-indigo-300',
  high: 'text-red-700 dark:text-red-300',
};

export function StatusBadge({ status }: { status: Status }) {
  return (
    <span data-testid="status-badge" className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColors[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <span className={`text-xs font-semibold uppercase ${priorityColors[priority]}`}>
      {priority === 'high' ? '▲ ' : priority === 'low' ? '▼ ' : '● '}
      {priority}
    </span>
  );
}
