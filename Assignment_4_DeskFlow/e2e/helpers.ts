import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'Password123!';

export async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

export async function loginOk(page: Page, email: string) {
  await login(page, email);
  await expect(page).toHaveURL(/\/dashboard$/);
}
