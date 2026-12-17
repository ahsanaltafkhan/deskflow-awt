'use client';

export default function TicketError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="card p-8 text-center">
      <p className="text-4xl">⚠️</p>
      <h1 className="mt-2 text-lg font-semibold">Something went wrong while loading this ticket</h1>
      <p className="mt-1 text-sm text-slate-500">{error.digest ? `Reference: ${error.digest}` : error.message}</p>
      <button type="button" onClick={reset} className="btn-primary mt-5">
        Try again
      </button>
    </div>
  );
}
