import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';
import { API_URL } from '@/lib/config';
import type { Plan } from '@/lib/types';

export const metadata = { title: 'Pricing' };

// ISR: generated at build time, regenerated in the background at most every 120 seconds.
export const revalidate = 120;

async function getPlans(): Promise<{ data: Plan[]; generatedAt: string | null }> {
  try {
    const res = await fetch(`${API_URL}/api/v1/plans`, { next: { revalidate: 120 } });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  } catch {
    return { data: [], generatedAt: null };
  }
}

export default async function PricingPage() {
  const { data: plans, generatedAt } = await getPlans();
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-6xl px-6 py-16">
        <h1 className="text-center text-4xl font-bold">Simple pricing</h1>
        <p className="mt-3 text-center text-slate-600 dark:text-slate-400">Start free, upgrade when your team grows.</p>
        {plans.length === 0 ? (
          <p role="alert" className="mt-10 text-center text-sm text-red-600">
            Plans are temporarily unavailable. Please try again shortly.
          </p>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {plans.map((p) => (
              <div key={p.id} className={`card flex flex-col p-6 ${p.id === 'pro' ? 'ring-2 ring-indigo-600' : ''}`}>
                {p.id === 'pro' && <span className="mb-2 self-start rounded-full bg-indigo-600 px-3 py-0.5 text-xs font-semibold text-white">Most popular</span>}
                <h2 className="text-xl font-semibold">{p.name}</h2>
                <p className="mt-2">
                  <span className="text-4xl font-bold">${p.priceMonthly}</span>
                  <span className="text-slate-500"> / month</span>
                </p>
                <ul className="mt-5 flex-1 space-y-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f}>✓ {f}</li>
                  ))}
                </ul>
                <Link href="/register" className={`${p.id === 'pro' ? 'btn-primary' : 'btn-secondary'} mt-6`}>
                  Choose {p.name}
                </Link>
              </div>
            ))}
          </div>
        )}
        {generatedAt && <p className="mt-8 text-center text-xs text-slate-400">Plans fetched from the API at {generatedAt} (revalidated every 120 s)</p>}
      </main>
    </>
  );
}
