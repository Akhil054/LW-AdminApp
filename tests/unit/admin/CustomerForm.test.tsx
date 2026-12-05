import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CustomerForm } from '@/components/customers/CustomerForm';
import { CUSTOMER_MESSAGES } from '@/constants/customerConstants';
import { ApiError, customerService } from '@/services';
import type { Customer } from '@/types/customer';
import { useToastZustand } from '@/zustand/useToastZustand';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('@/services', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services')>();
  return {
    ...actual,
    customerService: {
      ...actual.customerService,
      createCustomer: vi.fn(),
      updateCustomer: vi.fn(),
      uploadCustomerLogo: vi.fn(),
    },
  };
});
const createCustomer = vi.mocked(customerService.createCustomer);
const updateCustomer = vi.mocked(customerService.updateCustomer);
const uploadCustomerLogo = vi.mocked(customerService.uploadCustomerLogo);

const CUSTOMER: Customer = {
  id: 7,
  slug: 'steedgo',
  name: 'SteedGo',
  industry: 'Mobility & vehicle rental',
  productSlug: 'mobility-management-platform',
  outcome: 'Bookings, fleet and hub ops on one platform.',
  summary: 'SteedGo moved bookings and fleet tracking onto one platform.',
  challenge: ['Bookings were tracked in spreadsheets.'],
  delivered: ['Online booking and payments'],
  results: [{ title: 'One source of truth', description: 'Everyone sees the same.', icon: 'eye' }],
  displayOrder: 10,
  status: 'published',
  logoMimeType: 'image/png',
  logoSizeBytes: 1234,
  logoVersion: '1764000000000',
  publishedAt: '2026-12-01T10:00:00.000Z',
  createdAt: '2026-12-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
};

const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const pngFile = () => new File([PNG_BYTES], 'logo.png', { type: 'image/png' });

beforeEach(() => {
  push.mockReset();
  createCustomer.mockReset();
  updateCustomer.mockReset();
  uploadCustomerLogo.mockReset();
  useToastZustand.setState({ toasts: [] });
});

const fillRequired = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.type(screen.getByLabelText('Customer / project name'), 'Acme Logistics');
  await user.type(screen.getByLabelText('Category'), 'Logistics');
  await user.type(screen.getByLabelText('Short description'), 'Dispatch on one screen.');
  await user.type(screen.getByLabelText('Summary'), 'Acme moved dispatch onto one platform.');
  await user.type(screen.getByLabelText('The challenge, paragraph 1'), 'Dispatch ran on calls.');
  await user.type(screen.getByLabelText('What we delivered, point 1'), 'A dispatch board');
  await user.type(screen.getByLabelText('Result 1 Title'), 'One view');
  await user.type(screen.getByLabelText('Result 1 Description'), 'Everyone sees the same board.');
};

describe('CustomerForm (create)', () => {
  it('shows every problem under its field and focuses the first one', async () => {
    const user = userEvent.setup();
    render(<CustomerForm />);
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    for (const message of [
      CUSTOMER_MESSAGES.NAME_LENGTH,
      CUSTOMER_MESSAGES.INDUSTRY_LENGTH,
      CUSTOMER_MESSAGES.OUTCOME_LENGTH,
      CUSTOMER_MESSAGES.SUMMARY_LENGTH,
      CUSTOMER_MESSAGES.CHALLENGE_COUNT,
      CUSTOMER_MESSAGES.DELIVERED_COUNT,
      CUSTOMER_MESSAGES.RESULT_TITLE_LENGTH,
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument();
    }
    expect(screen.getByLabelText('Customer / project name')).toHaveFocus();
    expect(createCustomer).not.toHaveBeenCalled();
  });

  it('publishes with blank rows dropped and no display order (after the last customer)', async () => {
    createCustomer.mockResolvedValue({ customer: { ...CUSTOMER, id: 12 } });
    const user = userEvent.setup();
    render(<CustomerForm />);
    await fillRequired(user);
    await user.selectOptions(screen.getByLabelText('Product used'), 'ai-automation-platform');
    await user.click(screen.getByRole('button', { name: 'Add point to what we delivered' }));
    expect(screen.getByLabelText('What we delivered, point 2')).toHaveFocus();
    await user.selectOptions(screen.getByLabelText('Result 1 Icon'), 'zap');
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/customers/12'));
    expect(createCustomer).toHaveBeenCalledWith({
      name: 'Acme Logistics',
      industry: 'Logistics',
      productSlug: 'ai-automation-platform',
      outcome: 'Dispatch on one screen.',
      summary: 'Acme moved dispatch onto one platform.',
      challenge: ['Dispatch ran on calls.'],
      delivered: ['A dispatch board'],
      results: [{ title: 'One view', description: 'Everyone sees the same board.', icon: 'zap' }],
      status: 'published',
    });
    expect(uploadCustomerLogo).not.toHaveBeenCalled();
    expect(useToastZustand.getState().toasts[0]?.message).toBe(CUSTOMER_MESSAGES.CREATED_PUBLISHED);
  });

  it('saves a draft with a display order, and uploads the chosen logo after creating', async () => {
    createCustomer.mockResolvedValue({ customer: { ...CUSTOMER, id: 12 } });
    uploadCustomerLogo.mockResolvedValue({ customer: CUSTOMER });
    const user = userEvent.setup();
    render(<CustomerForm />);
    await user.upload(screen.getByLabelText('Logo (optional)'), pngFile());
    expect(await screen.findByRole('img', { name: 'Current logo' })).toBeInTheDocument();
    await fillRequired(user);
    await user.type(screen.getByLabelText('Display order (optional)'), '25');
    await user.click(screen.getByRole('button', { name: 'Save as draft' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/customers/12'));
    expect(createCustomer).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'draft', displayOrder: 25 })
    );
    expect(uploadCustomerLogo).toHaveBeenCalledWith(12, Buffer.from(PNG_BYTES).toString('base64'));
    expect(useToastZustand.getState().toasts[0]?.message).toBe(CUSTOMER_MESSAGES.CREATED_DRAFT);
  });

  it('keeps the new customer when the logo upload fails, and says so', async () => {
    createCustomer.mockResolvedValue({ customer: { ...CUSTOMER, id: 12 } });
    uploadCustomerLogo.mockRejectedValue(new ApiError(400, 'Please correct the fields.'));
    const user = userEvent.setup();
    render(<CustomerForm />);
    await user.upload(screen.getByLabelText('Logo (optional)'), pngFile());
    await fillRequired(user);
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    await waitFor(() => expect(push).toHaveBeenCalledWith('/admin/customers/12'));
    expect(useToastZustand.getState().toasts.map((toast) => toast.message)).toContain(
      CUSTOMER_MESSAGES.LOGO_UPLOAD_FAILED_AFTER_CREATE
    );
  });

  it('refuses an SVG logo before anything is sent', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<CustomerForm />);
    await user.upload(
      screen.getByLabelText('Logo (optional)'),
      new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' })
    );
    expect(await screen.findByText(CUSTOMER_MESSAGES.LOGO_TYPE)).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Current logo' })).not.toBeInTheDocument();
  });

  it('adds a result and puts the cursor in its title; shows the API’s results error', async () => {
    createCustomer.mockRejectedValue(
      new ApiError(400, 'Please correct the highlighted fields.', {
        results: CUSTOMER_MESSAGES.RESULT_ICON_INVALID,
      })
    );
    const user = userEvent.setup();
    render(<CustomerForm />);
    await fillRequired(user);
    await user.click(screen.getByRole('button', { name: 'Add result' }));
    expect(screen.getByLabelText('Result 2 Title')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Remove result 2' }));
    await user.click(screen.getByRole('button', { name: 'Publish' }));

    expect(await screen.findByText(CUSTOMER_MESSAGES.RESULT_ICON_INVALID)).toBeInTheDocument();
    expect(screen.getByLabelText('Result 1 Title')).toHaveFocus();
  });
});

describe('CustomerForm (edit)', () => {
  it('fills in the customer and saves only its content, display order included', async () => {
    updateCustomer.mockResolvedValue({ customer: CUSTOMER });
    const onSaved = vi.fn();
    const user = userEvent.setup();
    render(<CustomerForm customer={CUSTOMER} onSaved={onSaved} />);
    expect(screen.getByLabelText('Customer / project name')).toHaveValue('SteedGo');
    expect(screen.getByLabelText('Display order')).toHaveValue(10);
    expect(screen.queryByLabelText(/logo/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Publish' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(CUSTOMER));
    const payload = updateCustomer.mock.calls[0]?.[1];
    expect(payload).toMatchObject({ displayOrder: 10, results: CUSTOMER.results });
    expect(payload).not.toHaveProperty('status');
  });

  it('is read-only for VIEWERs', () => {
    render(<CustomerForm customer={CUSTOMER} readOnly />);
    expect(screen.getByLabelText('Customer / project name')).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Save changes' })).not.toBeInTheDocument();
  });
});
