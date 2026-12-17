'use client';

import { NEXT_STATUS, STATUSES, STATUS_LABEL, type Role, type Status } from '@/lib/types';
import { StatusBadge } from './Badges';

interface Props {
  role: Role;
  status: Status;
  pending?: boolean;
  onChange: (status: Status) => void;
}

// Agents/admins get a status selector; customers only see the badge.
// All statuses are selectable on purpose: the backend decides and answers 409 for an invalid jump.
export function StatusControl({ role, status, pending, onChange }: Props) {
  if (role === 'customer') return <StatusBadge status={status} />;
  const next = NEXT_STATUS[status];
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusBadge status={status} />
      <label htmlFor="status-select" className="sr-only">
        Change status
      </label>
      <select
        id="status-select"
        className="input w-auto py-1"
        value={status}
        disabled={pending}
        onChange={(e) => onChange(e.target.value as Status)}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
            {s === next ? ' (next step)' : ''}
          </option>
        ))}
      </select>
      {next && (
        <button type="button" className="btn-primary py-1" disabled={pending} onClick={() => onChange(next)}>
          Move to {STATUS_LABEL[next]}
        </button>
      )}
    </div>
  );
}
