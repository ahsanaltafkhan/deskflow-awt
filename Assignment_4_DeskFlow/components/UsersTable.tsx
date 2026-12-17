'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/client-api';
import type { Page, Role, User } from '@/lib/types';
import { useToast } from './Toast';

const ROLES: Role[] = ['admin', 'agent', 'customer'];

export function UsersTable({ initial, currentUserId }: { initial: Page<User>; currentUserId: string }) {
  const qc = useQueryClient();
  const toast = useToast();
  const { data } = useQuery({ queryKey: ['users'], queryFn: () => apiClient<Page<User>>('/users?limit=100'), initialData: initial });
  const mutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: Role }) => apiClient<User>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify({ role }) }),
    onSuccess: (u) => {
      qc.setQueryData<Page<User>>(['users'], (p) => (p ? { ...p, data: p.data.map((x) => (x._id === u._id ? u : x)) } : p));
      toast(`${u.name} is now ${u.role}`, 'success');
    },
    onError: (e) => toast(`Role change failed: ${e.message}`, 'error'),
  });

  return (
    <div className="card overflow-x-auto">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-900/60">
          <tr>
            <th className="th">Name</th>
            <th className="th">Email</th>
            <th className="th">Role</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {data.data.map((u) => (
            <tr key={u._id}>
              <td className="td font-medium">{u.name}</td>
              <td className="td text-slate-500">{u.email}</td>
              <td className="td">
                <label htmlFor={`role-${u._id}`} className="sr-only">
                  Role of {u.name}
                </label>
                <select
                  id={`role-${u._id}`}
                  className="input w-36 py-1"
                  value={u.role}
                  disabled={u._id === currentUserId || mutation.isPending}
                  title={u._id === currentUserId ? 'You cannot change your own role' : undefined}
                  onChange={(e) => mutation.mutate({ id: u._id, role: e.target.value as Role })}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
