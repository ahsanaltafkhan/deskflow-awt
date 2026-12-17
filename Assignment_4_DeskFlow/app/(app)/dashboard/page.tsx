import Link from 'next/link';
import { StatusBadge } from '@/components/Badges';
import { EmptyState } from '@/components/EmptyState';
import { formatDate } from '@/lib/format';
import { serverApi } from '@/lib/server-api';
import { getSession } from '@/lib/session';
import { STATUSES, STATUS_LABEL, type Page, type Stats, type Ticket } from '@/lib/types';

export const metadata = { title: 'Dashboard' };

// Server-rendered on every request (uses cookies -> dynamic).
export default async function DashboardPage() {
  const user = (await getSession())!;
  const [stats, recent] = await Promise.all([serverApi<Stats>('/stats'), serverApi<Page<Ticket>>('/tickets?limit=5')]);
  const total = STATUSES.reduce((n, s) => n + stats[s], 0);
  const greeting = { admin: 'Here is how your support team is doing.', agent: 'Here is the current ticket queue.', customer: 'Here are your support requests.' }[user.role];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Welcome, {user.name}</h1>
        <p className="text-sm text-slate-500">{greeting}</p>
      </div>

      <section aria-label="Ticket statistics" className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="card p-5">
          <p className="text-sm text-slate-500">{user.role === 'customer' ? 'My tickets' : 'All tickets'}</p>
          <p className="mt-1 text-3xl font-bold" data-testid="stat-total">
            {total}
          </p>
        </div>
        {STATUSES.map((s) => (
          <div key={s} className="card p-5">
            <p className="text-sm text-slate-500">{STATUS_LABEL[s]}</p>
            <p className="mt-1 text-3xl font-bold">{stats[s]}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card lg:col-span-2" aria-labelledby="recent">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
            <h2 id="recent" className="font-semibold">
              Recent tickets
            </h2>
            <Link href="/tickets" className="text-sm text-indigo-600 hover:underline">
              View all
            </Link>
          </div>
          {recent.data.length === 0 ? (
            <EmptyState title="No tickets yet" message="New tickets will show up here." />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recent.data.map((t) => (
                <li key={t._id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <Link href={`/tickets/${t._id}`} className="block truncate font-medium hover:underline">
                      #{t.number} {t.title}
                    </Link>
                    <p className="text-xs text-slate-500">{formatDate(t.createdAt)}</p>
                  </div>
                  <StatusBadge status={t.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card p-5" aria-labelledby="quick">
          <h2 id="quick" className="font-semibold">
            Quick actions
          </h2>
          <div className="mt-4 flex flex-col gap-2">
            <Link href="/tickets" className="btn-primary">
              {user.role === 'customer' ? 'Open a new ticket' : 'Work the queue'}
            </Link>
            {user.role === 'admin' && (
              <Link href="/admin/users" className="btn-secondary">
                Manage users &amp; roles
              </Link>
            )}
          </div>
          <p className="mt-4 text-xs text-slate-500">
            Signed in as <strong className="uppercase">{user.role}</strong>.
            {user.role === 'agent' && ' You can change ticket status and reply to customers.'}
            {user.role === 'customer' && ' You can create tickets and comment on your own tickets.'}
            {user.role === 'admin' && ' You have full access to this workspace.'}
          </p>
        </section>
      </div>
    </div>
  );
}
