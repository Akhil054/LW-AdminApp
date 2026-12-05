import { expect, test } from '@playwright/test';
import { ACCOUNTS } from './fixtures';

test.describe('admin', () => {
  test.use({ storageState: ACCOUNTS.admin.storage });

  test('the list shows each opening and links to its applications', async ({ page }) => {
    await page.goto('/admin');
    await page
      .getByRole('navigation', { name: 'Admin' })
      .getByRole('link', { name: 'Job Openings' })
      .click();
    await expect(page.getByRole('heading', { name: 'Job Openings', level: 1 })).toBeVisible();
    const row = page.getByRole('row', { name: /QA Engineer/ });
    await expect(row.getByText('Published', { exact: true })).toBeVisible();
    await expect(row.getByText('1–3 years')).toBeVisible();

    await row.getByRole('link', { name: '1 application for QA Engineer' }).click();
    await expect(page).toHaveURL(/\/admin\/job-applications\?jobSlug=qa-engineer$/);
    await expect(page.getByRole('link', { name: 'LW-JA-0001', exact: true })).toBeVisible();
  });

  test('a new opening shows every problem before anything is sent', async ({ page }) => {
    await page.goto('/admin/job-openings/new');
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Title must be between 3 and 120 characters.')).toBeVisible();
    await expect(page.getByText('Add between 1 and 20 points.')).toHaveCount(2);
    await expect(page.getByLabel('Job title')).toBeFocused();
  });

  test('create, publish, close, move to draft and delete an opening', async ({ page }) => {
    await page.goto('/admin/job-openings');
    await page.getByRole('link', { name: 'New opening' }).click();
    await page.getByLabel('Job title').fill('Backend Intern');
    await page
      .getByLabel(/^Headline/)
      .fill('Help build the APIs behind our products and customer projects.');
    await page.getByLabel('Type').selectOption('internship');
    await page.getByLabel('Work mode').selectOption('remote');
    await page.getByLabel('Location').fill('Bengaluru, India');
    await page.getByLabel('Maximum experience (years, optional)').fill('1');
    await page.getByLabel('Requirements, point 1').fill('Basic Node.js');
    await page.getByRole('button', { name: 'Add point to requirements' }).click();
    await page.getByLabel('Requirements, point 2').fill('Basic SQL');
    await page.getByLabel('Responsibilities, point 1').fill('Write API endpoints with tests');
    await page.getByRole('button', { name: 'Publish' }).click();

    await expect(page.getByRole('status').getByText(/Opening published/)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/job-openings\/\d+$/);
    await expect(page.getByRole('heading', { name: 'Backend Intern', level: 1 })).toBeVisible();
    const status = page.getByRole('region', { name: 'Status' });
    await expect(status.getByText('Published', { exact: true })).toBeVisible();
    await expect(status.getByText('backend-intern')).toBeVisible();

    await page.getByLabel('Location').fill('Pune, India');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('status').getByText('Changes saved.')).toBeVisible();

    await status.getByRole('button', { name: 'Close opening' }).click();
    await expect(status.getByText('Closed', { exact: true })).toBeVisible();
    await status.getByRole('button', { name: 'Move to draft' }).click();
    await expect(status.getByText('Draft', { exact: true })).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    await status.getByRole('button', { name: 'Delete' }).click();
    await expect(page).toHaveURL(/\/admin\/job-openings$/);
    await expect(page.getByRole('status').getByText('Opening deleted.')).toBeVisible();
    await expect(page.getByRole('row', { name: /Backend Intern/ })).toHaveCount(0);
  });
});

test.describe('viewer', () => {
  test.use({ storageState: ACCOUNTS.viewer.storage });

  test('sees openings read-only', async ({ page }) => {
    await page.goto('/admin/job-openings');
    await expect(page.getByRole('row', { name: /QA Engineer/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'New opening' })).toHaveCount(0);

    await page.getByRole('link', { name: 'QA Engineer', exact: true }).click();
    await expect(page.getByLabel('Job title')).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Save changes' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Close opening' })).toHaveCount(0);
  });
});
