import Link from 'next/link';

// Rendered by forbidden(); Next.js sends HTTP status 403 with this page.
export default function Forbidden() {
  return (
    <main className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <p className="text-6xl font-bold text-red-600">403</p>
        <h1 className="mt-2 text-xl font-semibold">Access denied</h1>
        <p className="mt-1 text-sm text-slate-500">This page is only available to administrators.</p>
        <Link href="/dashboard" className="btn-primary mt-6">
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
