'use client';

import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useTickets } from '@/hooks/useTickets';
import { useSocketEvent } from '@/hooks/useSocket';
import { formatDate } from '@/lib/format';
import { PRIORITIES, STATUSES, STATUS_LABEL, nameOf, type Role, type Ticket } from '@/lib/types';
import { PriorityBadge, StatusBadge } from './Badges';
import { CreateTicketForm } from './CreateTicketForm';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';
import { TableSkeleton } from './Skeleton';
import { useToast } from './Toast';

const LIMIT = 10;

export function TicketList({ role }: { role: Role }) {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const qc = useQueryClient();
  const toast = useToast();

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isPending, isError, error, isFetching } = useTickets({ q, status, priority, page, limit: LIMIT });

  // Real-time: the server only sends events this user may see (tenant + role + ownership).
  useSocketEvent<Ticket>('ticket:created', (t) => {
    qc.invalidateQueries({ queryKey: ['tickets'] });
    toast(`New ticket #${t.number}: ${t.title}`, 'info');
  });
  useSocketEvent<Ticket>('ticket:updated', () => qc.invalidateQueries({ queryKey: ['tickets'] }));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Tickets</h1>
          <p className="text-sm text-slate-500">{role === 'customer' ? 'Your support requests' : 'All tickets of your company'}</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)} aria-expanded={showForm}>
          {showForm ? 'Close' : '+ New ticket'}
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <h2 className="mb-3 font-semibold">New ticket</h2>
          <CreateTicketForm onDone={() => setShowForm(false)} />
        </div>
      )}

      <div className="card">
        <div className="flex flex-wrap gap-3 border-b border-slate-200 p-4 dark:border-slate-800">
          <div className="min-w-56 flex-1">
            <label htmlFor="search" className="sr-only">
              Search tickets
            </label>
            <input id="search" type="search" className="input" placeholder="Search title or description…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div>
            <label htmlFor="status-filter" className="sr-only">
              Filter by status
            </label>
            <select id="status-filter" className="input" value={status} onChange={(e) => (setStatus(e.target.value), setPage(1))}>
              <option value="">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="priority-filter" className="sr-only">
              Filter by priority
            </label>
            <select id="priority-filter" className="input" value={priority} onChange={(e) => (setPriority(e.target.value), setPage(1))}>
              <option value="">All priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p[0].toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
          </div>
          {isFetching && !isPending && <span className="self-center text-xs text-slate-400">Updating…</span>}
        </div>

        {isPending ? (
          <TableSkeleton />
        ) : isError ? (
          <p role="alert" className="p-6 text-sm text-red-600">
            Could not load tickets: {error.message}
          </p>
        ) : data.data.length === 0 ? (
          <EmptyState title="No tickets found" message={q || status || priority ? 'Try a different search or filter.' : 'Create the first ticket to get started.'} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                <thead className="bg-slate-50 dark:bg-slate-900/60">
                  <tr>
                    <th className="th">#</th>
                    <th className="th">Title</th>
                    <th className="th">Status</th>
                    <th className="th">Priority</th>
                    {role !== 'customer' && <th className="th">Customer</th>}
                    <th className="th">Assignee</th>
                    <th className="th">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.data.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="td text-slate-500">{t.number}</td>
                      <td className="td font-medium">
                        <Link href={`/tickets/${t._id}`} className="text-indigo-700 hover:underline dark:text-indigo-300">
                          {t.title}
                        </Link>
                      </td>
                      <td className="td">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="td">
                        <PriorityBadge priority={t.priority} />
                      </td>
                      {role !== 'customer' && <td className="td">{nameOf(t.createdBy)}</td>}
                      <td className="td">{nameOf(t.assignee)}</td>
                      <td className="td text-slate-500">{formatDate(t.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={data.page} limit={data.limit} total={data.total} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
