'use server';

import { revalidatePath } from 'next/cache';
import { ApiError } from '@/lib/errors';
import { serverApi } from '@/lib/server-api';
import type { Ticket } from '@/lib/types';
import { ticketSchema, toFieldErrors, type FieldErrors } from '@/lib/validation';

export interface TicketFormState {
  ok?: boolean;
  ticket?: Ticket;
  fieldErrors?: FieldErrors;
  formError?: string;
  submittedAt?: number;
}

// Server Action used by the "New ticket" form on /tickets.
export async function createTicketAction(_prev: TicketFormState, formData: FormData): Promise<TicketFormState> {
  const parsed = ticketSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    priority: formData.get('priority') ?? 'medium',
  });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error) };
  try {
    const ticket = await serverApi<Ticket>('/tickets', { method: 'POST', body: JSON.stringify(parsed.data) });
    revalidatePath('/dashboard');
    return { ok: true, ticket, submittedAt: Date.now() };
  } catch (e) {
    if (e instanceof ApiError) return { formError: e.message };
    throw e;
  }
}
