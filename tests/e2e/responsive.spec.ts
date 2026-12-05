import { expect, test } from '@playwright/test';
import { ACCOUNTS } from './fixtures';

test.use({ storageState: ACCOUNTS.admin.storage });

test('the sidebar collapses behind a menu button below 1024 px', async ({ page }) => {
  await page.goto('/admin');
  const nav = page.getByRole('navigation', { name: 'Admin' });
  await expect(nav).toBeHidden();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await expect(nav).toBeVisible();
  await nav.getByRole('link', { name: /Job Applications/ }).click();
  await expect(page.getByRole('heading', { name: 'Job Applications' })).toBeVisible();
  await expect(nav).toBeHidden();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
});
