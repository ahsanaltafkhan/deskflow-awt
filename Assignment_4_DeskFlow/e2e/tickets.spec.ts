import { expect, test } from '@playwright/test';
import { loginOk } from './helpers';

test('customer creates a ticket and it appears in the list', async ({ page }) => {
  const title = `E2E ticket ${Date.now()}`;
  await loginOk(page, 'customer2@acme.com');
  await page.getByRole('link', { name: 'Tickets' }).click();
  await page.getByRole('button', { name: '+ New ticket' }).click();
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Description').fill('Created by Playwright');
  await page.getByLabel('Priority', { exact: true }).selectOption('high');
  await page.getByRole('button', { name: 'Create ticket' }).click();
  await expect(page.getByText(/Ticket #\d+ created/)).toBeVisible();
  await expect(page.getByRole('link', { name: title })).toBeVisible();

  await page.getByRole('link', { name: title }).click();
  await expect(page.getByTestId('ticket-title')).toHaveText(title);
});

test('customer gets a genuine 403 page for /admin/users', async ({ page }) => {
  await loginOk(page, 'customer1@globex.com');
  const res = await page.goto('/admin/users');
  expect(res?.status()).toBe(403);
  await expect(page.getByText('Access denied')).toBeVisible();
});

test('unknown ticket id renders the not-found page', async ({ page }) => {
  await loginOk(page, 'admin1@globex.com');
  await page.goto('/tickets/000000000000000000000000');
  await expect(page.getByText('Ticket not found')).toBeVisible();
});
