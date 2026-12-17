import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';

// Static page (SSG): no request data, rendered once at build time.
export const dynamic = 'force-static';

const features = [
  { icon: '🏢', title: 'Multi-tenant by design', text: 'Every company gets an isolated workspace. Data never leaks between tenants.' },
  { icon: '⚡', title: 'Real-time updates', text: 'New tickets, status changes and comments appear instantly for the right people.' },
  { icon: '🔐', title: 'Role-based access', text: 'Admins, agents and customers each see exactly what they are allowed to see.' },
  { icon: '📈', title: 'Clear workflow', text: 'Open → In Progress → Resolved → Closed, enforced by the server.' },
];

export default function LandingPage() {
  return (
    <>
      <PublicHeader />
      <main>
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-indigo-600">Customer support, simplified</p>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">The helpdesk your whole team can actually keep up with</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            DeskFlow collects customer requests, routes them to your agents and keeps everyone updated in real time.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/register" className="btn-primary px-6 py-3 text-base">
              Create your workspace
            </Link>
            <Link href="/pricing" className="btn-secondary px-6 py-3 text-base">
              See pricing
            </Link>
          </div>
        </section>
        <section aria-labelledby="features" className="mx-auto max-w-6xl px-6 pb-20">
          <h2 id="features" className="sr-only">
            Features
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="card p-6">
                <div aria-hidden className="text-3xl">
                  {f.icon}
                </div>
                <h3 className="mt-3 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{f.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-500 dark:border-slate-800">
        DeskFlow · CSC337 Advanced Web Technologies · Assignment 4
      </footer>
    </>
  );
}
