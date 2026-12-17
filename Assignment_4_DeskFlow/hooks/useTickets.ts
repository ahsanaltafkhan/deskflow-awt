'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/client-api';
import type { Page, Ticket } from '@/lib/types';

export interface TicketFilters {
  q?: string;
  status?: string;
  priority?: string;
  page: number;
  limit: number;
}

export function ticketQueryString(f: TicketFilters) {
  const p = new URLSearchParams();
  Object.entries(f).forEach(([k, v]) => v !== undefined && v !== '' && p.set(k, String(v)));
  return p.toString();
}

export function useTickets(filters: TicketFilters) {
  return useQuery({
    queryKey: ['tickets', filters],
    queryFn: () => apiClient<Page<Ticket>>(`/tickets?${ticketQueryString(filters)}`),
    placeholderData: keepPreviousData,
  });
}
