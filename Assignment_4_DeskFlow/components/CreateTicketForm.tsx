'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useActionState, useEffect, useRef, useState } from 'react';
import { createTicketAction, type TicketFormState } from '@/app/actions/tickets';
import { ticketSchema, toFieldErrors, type FieldErrors } from '@/lib/validation';
import { Field } from './Field';
import { useToast } from './Toast';

export function CreateTicketForm({ onDone }: { onDone?: () => void }) {
  const [state, action, pending] = useActionState<TicketFormState, FormData>(createTicketAction, {});
  const [clientErrors, setClientErrors] = useState<FieldErrors | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const qc = useQueryClient();
  const toast = useToast();
  const errors = clientErrors ?? state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok && state.ticket) {
      formRef.current?.reset();
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast(`Ticket #${state.ticket.number} created`, 'success');
      onDone?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.submittedAt]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const parsed = ticketSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      e.preventDefault();
      setClientErrors(toFieldErrors(parsed.error));
    } else setClientErrors(null);
  };

  return (
    <form ref={formRef} action={action} onSubmit={onSubmit} noValidate className="space-y-3" aria-label="New ticket">
      {state.formError && (
        <p role="alert" className="text-sm text-red-600">
          {state.formError}
        </p>
      )}
      <Field label="Title" name="title" placeholder="Short summary of the problem" errors={errors.title} />
      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          className="input"
          aria-invalid={errors.description ? true : undefined}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description && (
          <p id="description-error" className="field-error">
            {errors.description[0]}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="priority" className="label">
          Priority
        </label>
        <select id="priority" name="priority" defaultValue="medium" className="input">
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
      </div>
      <button type="submit" className="btn-primary" disabled={pending}>
        {pending ? 'Creating…' : 'Create ticket'}
      </button>
    </form>
  );
}
