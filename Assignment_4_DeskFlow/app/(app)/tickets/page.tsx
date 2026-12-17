import { TicketList } from '@/components/TicketList';
import { getSession } from '@/lib/session';

export const metadata = { title: 'Tickets' };

// Server component shell; the list itself is a client component using TanStack Query.
export default async function TicketsPage() {
  const user = (await getSession())!;
  return <TicketList role={user.role} />;
}
