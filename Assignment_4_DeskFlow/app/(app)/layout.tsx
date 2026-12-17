import { redirect } from 'next/navigation';
import { LogoutButton } from '@/components/LogoutButton';
import { OnlineAgents } from '@/components/OnlineAgents';
import { Sidebar } from '@/components/Sidebar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getSession } from '@/lib/session';

// Shared application shell for all signed-in pages (server component).
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession(); // verified by the backend (/auth/me)
  if (!user) redirect('/login');
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar user={user}>
        <ThemeToggle />
        <LogoutButton />
        <div className="w-full">
          <OnlineAgents />
        </div>
      </Sidebar>
      <main className="flex-1 overflow-y-auto p-4 md:h-screen md:p-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
