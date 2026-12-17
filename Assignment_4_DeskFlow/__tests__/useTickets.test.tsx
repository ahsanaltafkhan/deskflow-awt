import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { useTickets } from '@/hooks/useTickets';

describe('useTickets (mocked API data hook)', () => {
  const page = { data: [{ _id: '1', number: 7, title: 'VPN down', status: 'open' }], page: 1, limit: 10, total: 1 };

  beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => page }) as jest.Mock;
  });

  it('calls the BFF proxy with filters and returns the page', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useTickets({ q: 'vpn', status: 'open', page: 1, limit: 10 }), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.data[0].title).toBe('VPN down');
    const url = (global.fetch as jest.Mock).mock.calls[0][0] as string;
    expect(url).toBe('/api/backend/tickets?q=vpn&status=open&page=1&limit=10');
  });

  it('exposes the server error message on failure', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({ error: { message: 'You do not have permission' } }) }) as jest.Mock;
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useTickets({ page: 1, limit: 10 }), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe('You do not have permission');
  });
});
