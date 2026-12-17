import Link from 'next/link';
import { LoginForm } from '@/components/LoginForm';
import { PublicHeader } from '@/components/PublicHeader';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-md px-6 py-16">
        <div className="card p-8">
          <h1 className="text-2xl font-semibold">Sign in</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">Welcome back to DeskFlow.</p>
          <LoginForm next={next} />
          <p className="mt-6 text-center text-sm text-slate-500">
            New company?{' '}
            <Link href="/register" className="font-medium text-indigo-600 hover:underline">
              Create a workspace
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
