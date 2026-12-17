'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { API_URL } from '@/lib/config';
import { ACCESS_COOKIE, ACCESS_MAX_AGE, REFRESH_COOKIE, REFRESH_MAX_AGE, cookieOptions, type TokenPair } from '@/lib/cookies';
import { loginSchema, registerSchema, toFieldErrors, type FieldErrors } from '@/lib/validation';

export interface FormState {
  fieldErrors?: FieldErrors;
  formError?: string;
  values?: Record<string, string>;
}

async function post(path: string, body: unknown) {
  const res = await fetch(`${API_URL}/api/v1${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  return { res, body: await res.json().catch(() => null) };
}

async function storeTokens(t: TokenPair) {
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, t.accessToken, cookieOptions(ACCESS_MAX_AGE));
  jar.set(REFRESH_COOKIE, t.refreshToken, cookieOptions(REFRESH_MAX_AGE));
}

const safeNext = (v: FormDataEntryValue | null) => {
  const s = String(v ?? '');
  return s.startsWith('/') && !s.startsWith('//') ? s : '/dashboard';
};

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = { email: String(formData.get('email') ?? '') };
  const parsed = loginSchema.safeParse({ email: formData.get('email'), password: formData.get('password') });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

  const { res, body } = await post('/auth/login', parsed.data);
  if (res.status === 429)
    return { formError: `Too many login attempts. Try again in ${res.headers.get('retry-after') ?? 60} seconds.`, values };
  if (!res.ok) return { formError: body?.error?.message ?? 'Login failed', values };

  await storeTokens(body);
  redirect(safeNext(formData.get('next')));
}

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const raw = Object.fromEntries(['companyName', 'name', 'email', 'password', 'confirmPassword'].map((k) => [k, String(formData.get(k) ?? '')]));
  const values = { companyName: raw.companyName, name: raw.name, email: raw.email };
  const parsed = registerSchema.safeParse(raw);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error), values };

  const { confirmPassword: _c, ...data } = parsed.data;
  const { res, body } = await post('/tenants', data);
  if (res.status === 409) return { fieldErrors: { email: ['This email is already registered'] }, values };
  if (res.status === 400 && body?.error?.details) {
    const fe: FieldErrors = {};
    for (const d of body.error.details) fe[d.field] = [d.message];
    return { fieldErrors: fe, values };
  }
  if (!res.ok) return { formError: body?.error?.message ?? 'Registration failed', values };

  const login = await post('/auth/login', { email: data.email, password: data.password });
  if (!login.res.ok) redirect('/login');
  await storeTokens(login.body);
  redirect('/dashboard');
}

export async function logoutAction() {
  const jar = await cookies();
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  if (refreshToken) await post('/auth/logout', { refreshToken }).catch(() => null); // invalidates it on the server
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
  redirect('/login');
}
