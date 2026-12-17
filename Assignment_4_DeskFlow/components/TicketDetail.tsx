'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { joinTicket, getSocket, useSocketEvent } from '@/hooks/useSocket';
import { apiClient } from '@/lib/client-api';
import { formatDate } from '@/lib/format';
import { STATUS_LABEL, nameOf, type Comment, type Role, type Status, type Ticket } from '@/lib/types';
import { commentSchema } from '@/lib/validation';
import { PriorityBadge } from './Badges';
import { StatusControl } from './StatusControl';
import { useToast } from './Toast';

interface Props {
  initialTicket: Ticket;
  initialComments: Comment[];
  user: { _id: string; role: Role };
}

export function TicketDetail({ initialTicket, initialComments, user }: Props) {
  const id = initialTicket._id;
  const qc = useQueryClient();
  const toast = useToast();
  const ticketKey = ['ticket', id];
  const commentsKey = ['comments', id];

  const { data: ticket } = useQuery({ queryKey: ticketKey, queryFn: () => apiClient<Ticket>(`/tickets/${id}`), initialData: initialTicket });
  const { data: comments } = useQuery({
    queryKey: commentsKey,
    queryFn: () => apiClient<Comment[]>(`/tickets/${id}/comments`),
    initialData: initialComments,
  });

  // ----- status change with optimistic update + rollback
  const statusMutation = useMutation({
    mutationFn: (status: Status) => apiClient<Ticket>(`/tickets/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onMutate: async (status) => {
      await qc.cancelQueries({ queryKey: ticketKey });
      const previous = qc.getQueryData<Ticket>(ticketKey);
      qc.setQueryData<Ticket>(ticketKey, (t) => (t ? { ...t, status } : t)); // show it immediately
      return { previous };
    },
    onError: (err, status, ctx) => {
      if (ctx?.previous) qc.setQueryData(ticketKey, ctx.previous); // rollback
      toast(`Could not change status to ${STATUS_LABEL[status]}: ${err.message}`, 'error');
    },
    onSuccess: (t) => {
      qc.setQueryData<Ticket>(ticketKey, (old) => (old ? { ...old, status: t.status, updatedAt: t.updatedAt } : old));
      qc.invalidateQueries({ queryKey: ['tickets'] });
      toast(`Status changed to ${STATUS_LABEL[t.status]}`, 'success');
    },
  });

  // ----- comments
  const [body, setBody] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);
  const addComment = (c: Comment) =>
    qc.setQueryData<Comment[]>(commentsKey, (list = []) => (list.some((x) => x._id === c._id) ? list : [...list, c]));
  const commentMutation = useMutation({
    mutationFn: (text: string) => apiClient<Comment>(`/tickets/${id}/comments`, { method: 'POST', body: JSON.stringify({ body: text }) }),
    onSuccess: (c) => {
      addComment(c);
      setBody('');
    },
    onError: (err) => setCommentError(err.message),
  });
  const submitComment = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = commentSchema.safeParse({ body });
    if (!parsed.success) return setCommentError(parsed.error.issues[0].message);
    setCommentError(null);
    commentMutation.mutate(parsed.data.body);
  };

  // ----- real-time: room join, live status, live comments, typing indicator
  const [typing, setTyping] = useState<string | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lastTypingSent = useRef(0);
  useEffect(() => joinTicket(id), [id]);
  useSocketEvent<Ticket>('ticket:updated', (t) => {
    if (t._id !== id) return;
    qc.setQueryData<Ticket>(ticketKey, (old) => (old ? { ...old, status: t.status, priority: t.priority, title: t.title, updatedAt: t.updatedAt } : old));
  });
  useSocketEvent<Comment>('comment:added', (c) => c.ticketId === id && addComment(c));
  useSocketEvent<{ ticketId: string; name: string; typing: boolean }>('ticket:typing', (e) => {
    if (e.ticketId !== id) return;
    setTyping(e.typing ? e.name : null);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => setTyping(null), 3000);
  });
  const onType = (v: string) => {
    setBody(v);
    if (Date.now() - lastTypingSent.current > 1500) {
      lastTypingSent.current = Date.now();
      getSocket().emit('ticket:typing', { ticketId: id, typing: true });
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/tickets" className="text-sm text-indigo-700 hover:underline dark:text-indigo-300">
        ← Back to tickets
      </Link>
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Ticket #{ticket.number}</p>
            <h1 className="text-2xl font-semibold" data-testid="ticket-title">
              {ticket.title}
            </h1>
          </div>
          <div data-testid="ticket-status">
            <StatusControl role={user.role} status={ticket.status} pending={statusMutation.isPending} onChange={(s) => statusMutation.mutate(s)} />
          </div>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-slate-500">Priority</dt>
            <dd>
              <PriorityBadge priority={ticket.priority} />
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Customer</dt>
            <dd>{nameOf(ticket.createdBy)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Assignee</dt>
            <dd>{nameOf(ticket.assignee)}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Last update</dt>
            <dd>{formatDate(ticket.updatedAt)}</dd>
          </div>
        </dl>
        <p className="mt-5 whitespace-pre-wrap rounded-lg bg-slate-50 p-4 text-sm dark:bg-slate-800/60">{ticket.description}</p>
      </div>

      <section className="card p-6" aria-labelledby="comments-heading">
        <h2 id="comments-heading" className="mb-4 font-semibold">
          Comments ({comments.length})
        </h2>
        {comments.length === 0 ? (
          <p className="text-sm text-slate-500">No comments yet.</p>
        ) : (
          <ol className="space-y-3">
            {comments.map((c) => (
              <li key={c._id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                <p className="text-xs text-slate-500">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{nameOf(c.authorId)}</span> · {formatDate(c.createdAt)}
                </p>
                <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
              </li>
            ))}
          </ol>
        )}
        <p aria-live="polite" className="mt-3 h-5 text-xs italic text-slate-500">
          {typing ? `${typing} is typing…` : ''}
        </p>
        <form onSubmit={submitComment} className="mt-2 space-y-2" noValidate>
          <label htmlFor="comment" className="label">
            Add a comment
          </label>
          <textarea
            id="comment"
            rows={3}
            className="input"
            value={body}
            onChange={(e) => onType(e.target.value)}
            aria-invalid={commentError ? true : undefined}
            aria-describedby={commentError ? 'comment-error' : undefined}
          />
          {commentError && (
            <p id="comment-error" className="field-error">
              {commentError}
            </p>
          )}
          <button type="submit" className="btn-primary" disabled={commentMutation.isPending}>
            {commentMutation.isPending ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      </section>
    </div>
  );
}
