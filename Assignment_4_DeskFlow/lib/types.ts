export type Role = 'admin' | 'agent' | 'customer';
export type Status = 'open' | 'in_progress' | 'resolved' | 'closed';
export type Priority = 'low' | 'medium' | 'high';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  tenantId: string;
  createdAt?: string;
}

export interface UserRef {
  _id: string;
  name: string;
  email?: string;
  role?: Role;
}

export interface Ticket {
  _id: string;
  number: number;
  title: string;
  description: string;
  priority: Priority;
  status: Status;
  assignee?: UserRef | string | null;
  createdBy: UserRef | string;
  tenantId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  ticketId: string;
  authorId: UserRef | string;
  body: string;
  createdAt: string;
}

export interface Page<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
}

export type Stats = Record<Status, number>;

export interface Plan {
  id: string;
  name: string;
  priceMonthly: number;
  agents: number | null;
  features: string[];
}

export const STATUSES: Status[] = ['open', 'in_progress', 'resolved', 'closed'];
export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
export const STATUS_LABEL: Record<Status, string> = {
  open: 'Open',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  closed: 'Closed',
};
// Same workflow as the backend (backend is the authority and answers 409 for anything else)
export const NEXT_STATUS: Record<Status, Status | null> = {
  open: 'in_progress',
  in_progress: 'resolved',
  resolved: 'closed',
  closed: null,
};
export const nameOf = (ref?: UserRef | string | null) => (ref && typeof ref === 'object' ? ref.name : '—');
