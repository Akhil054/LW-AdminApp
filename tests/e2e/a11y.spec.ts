import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ACCOUNTS, LISTS } from './fixtures';

const expectNoSeriousViolations = async (page: Page) => {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze();
  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical'
  );
  expect(serious.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
};

test('sign-in page has no serious accessibility issues', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  await expectNoSeriousViolations(page);
});

test.describe('signed in', () => {
  test.use({ storageState: ACCOUNTS.admin.storage });

  const pages = [
    '/admin',
    ...LISTS.map(({ path }) => `/admin/${path}`),
    ...LISTS.map(({ path }) => `/admin/${path}/1`),
    '/admin/job-openings',
    '/admin/job-openings/new',
    '/admin/job-openings/1',
    '/admin/customers',
    '/admin/customers/new',
    '/admin/customers/1',
  ];
  for (const path of pages) {
    test(`${path} has no serious accessibility issues`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
      await expectNoSeriousViolations(page);
    });
  }
});
