import Link from 'next/link';

export default function TicketNotFound() {
  return (
    <div className="card p-10 text-center">
      <p className="text-5xl font-bold text-indigo-600">404</p>
      <h1 className="mt-2 text-lg font-semibold">Ticket not found</h1>
      <p className="mt-1 text-sm text-slate-500">The ticket does not exist or you are not allowed to see it.</p>
      <Link href="/tickets" className="btn-primary mt-5">
        Back to tickets
      </Link>
    </div>
  );
}
