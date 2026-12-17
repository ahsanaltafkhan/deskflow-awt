'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Role } from '@/lib/types';

interface Props {
  user: { name: string; email: string; role: Role };
  children?: React.ReactNode; // footer slot (theme toggle, logout)
}

const links: { href: string; label: string; icon: string; roles: Role[] }[] = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'agent', 'customer'] },
  { href: '/tickets', label: 'Tickets', icon: '🎫', roles: ['admin', 'agent', 'customer'] },
  { href: '/admin/users', label: 'Users', icon: '👥', roles: ['admin'] },
];

// Role-aware navigation. This only hides links; the backend still enforces every permission.
export function Sidebar({ user, children }: Props) {
  const pathname = usePathname();
  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white md:h-screen md:w-60 md:border-b-0 md:border-r dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 px-5 py-4">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 font-bold text-white">D</span>
        <span className="text-lg font-semibold">DeskFlow</span>
      </div>
      <nav aria-label="Main" className="flex gap-1 px-3 md:flex-1 md:flex-col">
        {links
          .filter((l) => l.roles.includes(user.role))
          .map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <span aria-hidden>{l.icon}</span>
                {l.label}
              </Link>
            );
          })}
      </nav>
      <div className="hidden border-t border-slate-200 px-5 py-4 md:block dark:border-slate-800">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-xs text-slate-500">{user.email}</p>
        <span data-testid="role-chip" className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {user.role}
        </span>
        <div className="mt-3 flex flex-wrap gap-2">{children}</div>
      </div>
    </aside>
  );
}
