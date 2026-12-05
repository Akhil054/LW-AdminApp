import type { Metadata } from 'next';
import { CustomerListView } from '@/components/customers/CustomerListView';
import { CUSTOMERS_NAV } from '@/constants/navigationConstants';

export const metadata: Metadata = { title: CUSTOMERS_NAV.label };

const CustomersPage = () => <CustomerListView />;

export default CustomersPage;
