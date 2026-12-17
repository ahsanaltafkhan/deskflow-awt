import { expect, test } from '@playwright/test';
import { login, loginOk } from './helpers';

test('successful login shows the dashboard and stores tokens only in httpOnly cookies', async ({ page, context }) => {
  await loginOk(page, 'agent2@acme.com');
  await expect(page.getByRole('heading', { name: /Welcome, Acme agent 2/ })).toBeVisible();
  const cookies = await context.cookies();
  const access = cookies.find((c) => c.name === 'df_access');
  expect(access?.httpOnly).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain('df_access');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('eyJ');
});

test('incorrect password shows an inline server error', async ({ page }) => {
  await login(page, 'customer2@globex.com', 'wrong-password');
  await expect(page.getByRole('alert').filter({ hasText: 'Wrong email or password' })).toBeVisible();
  await expect(page).toHaveURL(/\/login/);
});

test('client-side zod validation shows inline field errors', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('not-an-email');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Enter a valid email address')).toBeVisible();
  await expect(page.getByText('Password is required')).toBeVisible();
});

test('protected route redirects to login when signed out, logout ends the session', async ({ page }) => {
  await page.goto('/tickets');
  await expect(page).toHaveURL(/\/login\?next=%2Ftickets/);
  await loginOk(page, 'agent2@globex.com');
  await page.getByRole('button', { name: 'Log out' }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
});
