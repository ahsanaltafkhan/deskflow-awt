import { notFound } from 'next/navigation';
import { TicketDetail } from '@/components/TicketDetail';
import { ApiError } from '@/lib/errors';
import { serverApi } from '@/lib/server-api';
import { getSession } from '@/lib/session';
import type { Comment, Ticket } from '@/lib/types';

export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = (await getSession())!;
  let ticket: Ticket;
  let comments: Comment[];
  try {
    [ticket, comments] = await Promise.all([serverApi<Ticket>(`/tickets/${id}`), serverApi<Comment[]>(`/tickets/${id}/comments`)]);
  } catch (e) {
    // the backend answers 404 for unknown ids, other tenants' tickets and other customers' tickets
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  return <TicketDetail initialTicket={ticket} initialComments={comments} user={{ _id: user._id, role: user.role }} />;
}
