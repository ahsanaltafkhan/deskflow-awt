import { expect, test } from '@playwright/test';
import { loginOk } from './helpers';

// Two independent browser sessions (separate cookie jars): an Acme customer and an Acme agent.
test('real-time: customer creates, agent sees it live, status flows back, invalid jump rolls back', async ({ browser }) => {
  const customerCtx = await browser.newContext();
  const agentCtx = await browser.newContext();
  const customer = await customerCtx.newPage();
  const agent = await agentCtx.newPage();
  const title = `Realtime ${Date.now()}`;

  await loginOk(agent, 'agent1@acme.com');
  await agent.goto('/tickets');
  await expect(agent.getByRole('table')).toBeVisible();

  // 1. customer creates a ticket
  await loginOk(customer, 'customer1@acme.com');
  await customer.goto('/tickets');
  await customer.getByRole('button', { name: '+ New ticket' }).click();
  await customer.getByLabel('Title').fill(title);
  await customer.getByLabel('Description').fill('Real-time demo');
  await customer.getByRole('button', { name: 'Create ticket' }).click();

  // 2. agent sees it without refreshing
  await expect(agent.getByRole('link', { name: title })).toBeVisible({ timeout: 10_000 });
  await expect(agent.getByText(`: ${title}`)).toBeVisible(); // toast "New ticket #n: <title>"

  // customer opens the ticket detail page
  await customer.getByRole('link', { name: title }).click();
  await expect(customer.getByTestId('ticket-status')).toContainText('Open');

  // 3. agent changes status -> 4. customer sees it on the detail page
  await agent.getByRole('link', { name: title }).click();
  await agent.getByRole('button', { name: 'Move to In Progress' }).click();
  await expect(agent.getByText('Status changed to In Progress')).toBeVisible();
  await expect(customer.getByTestId('ticket-status')).toContainText('In Progress', { timeout: 10_000 });

  // 5. invalid transition (In Progress -> Closed): server answers 409, UI rolls back
  await agent.getByLabel('Change status').selectOption('closed');
  await expect(agent.getByRole('alert').filter({ hasText: 'Cannot change status from in_progress to closed' })).toBeVisible();
  await expect(agent.getByTestId('ticket-status').getByTestId('status-badge')).toHaveText('In Progress');
  await expect(customer.getByTestId('ticket-status')).toContainText('In Progress');

  await customerCtx.close();
  await agentCtx.close();
});
