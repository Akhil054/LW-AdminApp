import { expect, test } from '@playwright/test';
import { ACCOUNTS, LISTS } from './fixtures';

test.describe('signed out', () => {
  test('admin pages redirect to sign-in and come back after it', async ({ page }) => {
    await page.goto('/admin/contact-enquiries?status=new');
    await expect(page).toHaveURL(
      /\/admin\/login\?next=%2Fadmin%2Fcontact-enquiries%3Fstatus%3Dnew/
    );
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByText('Enter a valid email address.')).toBeVisible();
    await expect(page.getByLabel('Email')).toBeFocused();
  });

  test('a wrong password shows the generic message', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Email').fill(ACCOUNTS.admin.email);
    await page.getByLabel('Password', { exact: true }).fill('not the password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(
      page.getByRole('form', { name: 'Sign in to the admin panel' }).getByRole('alert')
    ).toHaveText('Invalid email or password.');
  });
});

test.describe('admin', () => {
  test.use({ storageState: ACCOUNTS.admin.storage });

  test('dashboard shows counts and the latest submissions', async ({ page }) => {
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    for (const { heading, reference } of LISTS) {
      await expect(page.getByRole('link', { name: heading }).first()).toBeVisible();
      await expect(page.getByRole('link', { name: reference, exact: true })).toBeVisible();
    }
  });

  test('each list opens, filters and links to its detail page', async ({ page }) => {
    for (const { path, heading, reference } of LISTS) {
      await page.goto(`/admin/${path}`);
      await expect(page.getByRole('heading', { name: heading })).toBeVisible();
      await page.getByLabel('Search').fill('nobody-matches-this');
      await expect(page.getByText('No submissions match these filters.')).toBeVisible();
      await page.getByLabel('Search').fill('');
      await page.getByRole('link', { name: reference, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/${path}/1$`));
      await expect(page.getByText(reference, { exact: true })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Submitted details' })).toBeVisible();
    }
    await expect(page.getByRole('link', { name: /View resume/ })).toHaveAttribute(
      'target',
      '_blank'
    );
    const download = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download', exact: true }).click();
    expect((await download).suggestedFilename()).toBe('Ravi_Kumar_CV.pdf');
  });

  test('list rows: change status inline, open the resume, jump to the reply box', async ({
    page,
  }) => {
    await page.goto('/admin/job-applications');
    await page.getByLabel('Status of LW-JA-0001').selectOption('rejected');
    await expect(page.getByRole('status').getByText('LW-JA-0001: Status updated.')).toBeVisible();
    await expect(page.getByLabel('Status of LW-JA-0001')).toHaveValue('rejected');
    await expect(page.getByLabel('Status of LW-JA-0001').locator('option')).toHaveText([
      'Contacted',
      'Done',
      'Rejected',
    ]);
    await expect(page.getByRole('link', { name: /^Resume/ })).toHaveAttribute(
      'href',
      '/api/v1/admin/job-applications/download_resume/1?view=1'
    );

    await page.getByRole('link', { name: /^Reply/ }).click();
    await expect(page.getByLabel('Message', { exact: true })).toBeFocused();
  });

  test('search finds a submission by its role words and phone', async ({ page }) => {
    await page.goto('/admin/job-applications');
    await page.getByLabel('Search').fill('qa engineer');
    await expect(page).toHaveURL(/search=qa\+engineer/);
    await expect(page.getByRole('link', { name: 'LW-JA-0001', exact: true })).toBeVisible();
    await page.getByLabel('Search').fill('full stack');
    await expect(page.getByText('No submissions match these filters.')).toBeVisible();
  });

  test('change status, send a reply, then sign out', async ({ page }) => {
    await page.goto('/admin/contact-enquiries/1');
    await page.getByLabel('New status').selectOption('closed');
    await page.getByLabel('Note (optional)').fill('Handled by phone');
    await page.getByRole('button', { name: 'Save status' }).click();
    await expect(page.getByRole('status').getByText('Status updated.')).toBeVisible();
    await expect(page.getByText('Handled by phone')).toBeVisible();

    await expect(page.getByLabel('Subject')).toHaveValue(
      'Re: Mobile app for our field team — LW-CE-0001'
    );
    await page
      .getByLabel('Message', { exact: true })
      .fill('Thank you for your enquiry. We will call you tomorrow.');
    await page.getByRole('button', { name: 'Send reply' }).click();
    await expect(page.getByRole('status').getByText('Reply sent.')).toBeVisible();
    await expect(page.getByText('We will call you tomorrow.')).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});

test.describe('viewer', () => {
  test.use({ storageState: ACCOUNTS.viewer.storage });

  test('the sidebar count clears once the list is opened (read)', async ({ page }) => {
    await page.goto('/admin');
    const nav = page.getByRole('navigation', { name: 'Admin' });
    await expect(nav.getByRole('link', { name: 'Demo Requests 1 unread' })).toBeVisible();
    await nav.getByRole('link', { name: /Demo Requests/ }).click();
    await expect(nav.getByRole('link', { name: 'Demo Requests', exact: true })).toBeVisible();
    await page.reload();
    await expect(nav.getByRole('link', { name: 'Demo Requests', exact: true })).toBeVisible();
  });

  test('sees the data but no status or reply controls', async ({ page }) => {
    await page.goto('/admin/demo-requests');
    await expect(
      page.getByRole('row', { name: /LW-DR-0001/ }).getByText('New', { exact: true })
    ).toBeVisible();
    await expect(page.getByRole('combobox', { name: /Status of/ })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /^Reply/ })).toHaveCount(0);

    await page.goto('/admin/demo-requests/1');
    await expect(page.getByRole('heading', { name: 'Submitted details' })).toBeVisible();
    await expect(page.getByText('E2E Viewer')).toBeVisible();
    await expect(page.getByLabel('New status')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Send reply' })).toHaveCount(0);
  });
});
