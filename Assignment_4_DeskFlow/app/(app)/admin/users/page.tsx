import { forbidden } from 'next/navigation';
import { UsersTable } from '@/components/UsersTable';
import { serverApi } from '@/lib/server-api';
import { getSession } from '@/lib/session';
import type { Page, User } from '@/lib/types';

export const metadata = { title: 'Users' };

export default async function UsersPage() {
  const user = (await getSession())!;
  if (user.role !== 'admin') forbidden(); // real HTTP 403 (the API would also answer 403)
  const users = await serverApi<Page<User>>('/users?limit=100');
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="text-sm text-slate-500">Everyone in your company workspace. Change a role with the selector.</p>
      </div>
      <UsersTable initial={users} currentUserId={user._id} />
    </div>
  );
}
