import type { Metadata } from 'next';
import { NewCustomerView } from '@/components/customers/NewCustomerView';

export const metadata: Metadata = { title: 'New customer' };

const NewCustomerPage = () => <NewCustomerView />;

export default NewCustomerPage;
