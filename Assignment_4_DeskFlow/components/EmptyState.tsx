export function EmptyState({ title, message, action }: { title: string; message?: string; action?: React.ReactNode }) {
  return (
    <div role="status" className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <div aria-hidden className="text-4xl">📭</div>
      <h3 className="text-base font-semibold">{title}</h3>
      {message && <p className="max-w-sm text-sm text-slate-500">{message}</p>}
      {action}
    </div>
  );
}
