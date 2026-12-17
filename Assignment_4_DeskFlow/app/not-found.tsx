import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="grid min-h-[60vh] place-items-center p-6 text-center">
      <div>
        <p className="text-6xl font-bold text-indigo-600">404</p>
        <h1 className="mt-2 text-xl font-semibold">Page not found</h1>
        <p className="mt-1 text-sm text-slate-500">It does not exist, or you do not have access to it.</p>
        <Link href="/dashboard" className="btn-primary mt-6">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
