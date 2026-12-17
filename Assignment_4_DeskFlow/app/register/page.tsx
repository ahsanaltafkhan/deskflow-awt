import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';
import { RegisterForm } from '@/components/RegisterForm';

export const metadata = { title: 'Register your company' };

export default function RegisterPage() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-md px-6 py-12">
        <div className="card p-8">
          <h1 className="text-2xl font-semibold">Register your company</h1>
          <p className="mb-6 mt-1 text-sm text-slate-500">You will become the administrator of the new workspace.</p>
          <RegisterForm />
          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-indigo-600 hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
