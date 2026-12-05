import type { Metadata } from 'next';
import { DashboardView } from '@/components/dashboard/DashboardView';

export const metadata: Metadata = { title: 'Dashboard' };

const DashboardPage = () => <DashboardView />;

export default DashboardPage;
