'use client';

import { useActionState, useState } from 'react';
import { loginAction, type FormState } from '@/app/actions/auth';
import { loginSchema, toFieldErrors, type FieldErrors } from '@/lib/validation';
import { Field } from './Field';

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const errors = clientErrors ?? state.fieldErrors ?? {};

  // Same zod schema in the browser (instant feedback) and in the Server Action (authoritative).
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(toFieldErrors(parsed.error));
    } else setClientErrors(null);
  };

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="space-y-4">
      {state.formError && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200">
          {state.formError}
        </div>
      )}
      <input type="hidden" name="next" value={next ?? ''} />
      <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} errors={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" errors={errors.password} />
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  );
}
