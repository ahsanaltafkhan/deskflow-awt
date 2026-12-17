'use client';

import { useActionState, useState } from 'react';
import { registerAction, type FormState } from '@/app/actions/auth';
import { registerSchema, toFieldErrors, type FieldErrors } from '@/lib/validation';
import { Field } from './Field';

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(registerAction, {});
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const errors = clientErrors ?? state.fieldErrors ?? {};

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const parsed = registerSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(toFieldErrors(parsed.error));
    } else setClientErrors(null);
  };

  return (
    <form action={action} onSubmit={onSubmit} noValidate className="space-y-4">
      {state.formError && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
          {state.formError}
        </div>
      )}
      <Field label="Company name" name="companyName" defaultValue={state.values?.companyName} errors={errors.companyName} />
      <Field label="Your name" name="name" autoComplete="name" defaultValue={state.values?.name} errors={errors.name} />
      <Field label="Work email" name="email" type="email" autoComplete="email" defaultValue={state.values?.email} errors={errors.email} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" errors={errors.password} />
      <Field label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" errors={errors.confirmPassword} />
      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? 'Creating workspace…' : 'Create company workspace'}
      </button>
    </form>
  );
}
