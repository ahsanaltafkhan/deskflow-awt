import { loginSchema, registerSchema, ticketSchema, toFieldErrors } from '@/lib/validation';

describe('loginSchema (validation)', () => {
  it('accepts a valid email + password', () => {
    expect(loginSchema.safeParse({ email: 'agent1@acme.com', password: 'x' }).success).toBe(true);
  });
  it('returns field errors for a bad email and empty password', () => {
    const r = loginSchema.safeParse({ email: 'not-an-email', password: '' });
    expect(r.success).toBe(false);
    const errors = toFieldErrors(r.error!);
    expect(errors.email?.[0]).toBe('Enter a valid email address');
    expect(errors.password?.[0]).toBe('Password is required');
  });
});

describe('registerSchema + ticketSchema (validation)', () => {
  it('rejects short passwords and mismatching confirmation', () => {
    const r = registerSchema.safeParse({ companyName: 'Initech', name: 'Bill', email: 'bill@initech.com', password: 'short', confirmPassword: 'other' });
    const errors = toFieldErrors(r.error!);
    expect(errors.password?.[0]).toMatch(/at least 8/);
    expect(errors.confirmPassword?.[0]).toBe('Passwords do not match');
  });
  it('requires a title of 3+ characters and a known priority', () => {
    const r = ticketSchema.safeParse({ title: 'ab', description: 'x', priority: 'urgent' });
    const errors = toFieldErrors(r.error!);
    expect(errors.title?.[0]).toMatch(/at least 3/);
    expect(errors.priority).toBeDefined();
    expect(ticketSchema.safeParse({ title: 'Printer broken', description: 'Tray 2', priority: 'high' }).success).toBe(true);
  });
});
