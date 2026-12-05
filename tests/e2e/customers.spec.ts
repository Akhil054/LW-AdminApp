import { expect, test } from '@playwright/test';
import { ACCOUNTS } from './fixtures';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64'
);

test.describe('admin', () => {
  test.use({ storageState: ACCOUNTS.admin.storage });

  test('the list shows the seeded customers in website order, with their logos', async ({
    page,
  }) => {
    await page.goto('/admin');
    await page
      .getByRole('navigation', { name: 'Admin' })
      .getByRole('link', { name: 'Customers' })
      .click();
    await expect(page.getByRole('heading', { name: 'Customers', level: 1 })).toBeVisible();
    const rows = page.getByRole('row');
    await expect(rows.nth(1)).toContainText('SteedGo');
    const steedgo = page.getByRole('row', { name: /SteedGo/ });
    await expect(steedgo.getByText('Published', { exact: true })).toBeVisible();
    await expect(steedgo.getByText('Mobility Management Platform')).toBeVisible();
    await expect(steedgo.getByRole('img', { name: 'SteedGo logo' })).toBeVisible();
    await expect(page.getByRole('row', { name: /SmartFleet/ }).getByRole('img')).toHaveCount(0);
  });

  test('a new customer shows every problem before anything is sent', async ({ page }) => {
    await page.goto('/admin/customers/new');
    await page.getByRole('button', { name: 'Publish' }).click();
    await expect(page.getByText('Name must be between 2 and 100 characters.')).toBeVisible();
    await expect(page.getByText('Add between 1 and 5 challenge paragraphs.')).toBeVisible();
    await expect(page.getByLabel('Customer / project name')).toBeFocused();
  });

  test('create with a logo, edit, hide, move to draft, remove the logo and delete', async ({
    page,
  }) => {
    await page.goto('/admin/customers');
    await page.getByRole('link', { name: 'New customer' }).click();
    await page.getByLabel('Logo (optional)').setInputFiles({
      name: 'acme.png',
      mimeType: 'image/png',
      buffer: PNG,
    });
    await expect(page.getByRole('img', { name: 'Current logo' })).toBeVisible();
    await page.getByLabel('Customer / project name').fill('Acme Logistics');
    await page.getByLabel('Category').fill('Logistics');
    await page.getByLabel('Product used').selectOption('smart-analytics-platform');
    await page.getByLabel('Short description').fill('Dispatch and tracking on one screen.');
    await page.getByLabel('Summary').fill('Acme moved dispatch from phone calls to one platform.');
    await page.getByLabel('The challenge, paragraph 1').fill('Dispatch ran on phone calls.');
    await page.getByLabel('What we delivered, point 1').fill('A dispatch board for every hub');
    await page.getByRole('textbox', { name: 'Result 1 Title' }).fill('One view');
    await page
      .getByRole('textbox', { name: 'Result 1 Description' })
      .fill('Everyone sees the same board.');
    await page.getByRole('combobox', { name: 'Result 1 Icon' }).selectOption('eye');
    await page.getByRole('button', { name: 'Publish' }).click();

    await expect(page.getByRole('status').getByText(/Customer published/)).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/customers\/\d+$/);
    await expect(page.getByRole('heading', { name: 'Acme Logistics', level: 1 })).toBeVisible();
    const status = page.getByRole('region', { name: 'Status' });
    await expect(status.getByText('Published', { exact: true })).toBeVisible();
    await expect(status.getByText('acme-logistics')).toBeVisible();
    await expect(status.getByRole('button', { name: 'Delete' })).toHaveCount(0);
    const logo = page.getByRole('region', { name: 'Logo' });
    await expect(logo.getByRole('img', { name: 'Current logo' })).toBeVisible();
    await expect(page.getByLabel('Display order')).toHaveValue('60');

    await page.getByLabel('Category').fill('Logistics & delivery');
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByRole('status').getByText('Changes saved.')).toBeVisible();

    await status.getByRole('button', { name: 'Hide from website' }).click();
    await expect(status.getByText('Hidden', { exact: true })).toBeVisible();
    await status.getByRole('button', { name: 'Move to draft' }).click();
    await expect(status.getByText('Draft', { exact: true })).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    await logo.getByRole('button', { name: 'Remove logo' }).click();
    await expect(page.getByRole('status').getByText(/Logo removed/)).toBeVisible();
    await expect(logo.getByText('No logo')).toBeVisible();

    page.once('dialog', (dialog) => dialog.accept());
    await status.getByRole('button', { name: 'Delete' }).click();
    await expect(page).toHaveURL(/\/admin\/customers$/);
    await expect(page.getByRole('status').getByText('Customer deleted.')).toBeVisible();
    await expect(page.getByRole('row', { name: /Acme Logistics/ })).toHaveCount(0);
  });

  test('replacing a logo with a file that is not an image is refused by the API', async ({
    page,
  }) => {
    await page.goto('/admin/customers/1');
    const logo = page.getByRole('region', { name: 'Logo' });
    await page.getByLabel('Replace logo').setInputFiles({
      name: 'fake.png',
      mimeType: 'image/png',
      buffer: Buffer.from('not really a png'),
    });
    await expect(logo.getByText('The logo must be a PNG, JPEG or WebP image.')).toBeVisible();
    await expect(logo.getByRole('img', { name: 'Current logo' })).toBeVisible();
  });
});

test.describe('viewer', () => {
  test.use({ storageState: ACCOUNTS.viewer.storage });

  test('sees customers read-only', async ({ page }) => {
    await page.goto('/admin/customers');
    await expect(page.getByRole('row', { name: /SteedGo/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'New customer' })).toHaveCount(0);

    await page.getByRole('link', { name: 'SteedGo', exact: true }).click();
    await expect(page.getByLabel('Customer / project name')).toBeDisabled();
    await expect(page.getByLabel('Replace logo')).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Save changes' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Hide from website' })).toHaveCount(0);
  });
});
