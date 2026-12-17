import Link from 'next/link';

export function PublicHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">D</span>
          DeskFlow
        </Link>
        <nav aria-label="Public" className="flex items-center gap-4 text-sm">
          <Link href="/pricing" className="hover:text-indigo-600">
            Pricing
          </Link>
          <Link href="/login" className="hover:text-indigo-600">
            Sign in
          </Link>
          <Link href="/register" className="btn-primary py-1.5">
            Start free
          </Link>
        </nav>
      </div>
    </header>
  );
}
