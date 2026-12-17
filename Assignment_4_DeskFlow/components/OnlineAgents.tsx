'use client';

import { useState } from 'react';
import { useSocketEvent } from '@/hooks/useSocket';

// Agent presence pushed by the server (presence:update) for this tenant only.
export function OnlineAgents() {
  const [agents, setAgents] = useState<{ id: string; name: string }[] | null>(null);
  useSocketEvent<{ id: string; name: string }[]>('presence:update', setAgents);
  if (!agents) return null;
  return (
    <p className="text-xs text-slate-500" title={agents.map((a) => a.name).join(', ')}>
      <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden />
      {agents.length} agent{agents.length === 1 ? '' : 's'} online
    </p>
  );
}
