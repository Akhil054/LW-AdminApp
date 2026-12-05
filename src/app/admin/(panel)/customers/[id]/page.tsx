import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CustomerEditView } from '@/components/customers/CustomerEditView';

interface CustomerPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = { title: 'Customer' };

const CustomerPage = async ({ params }: CustomerPageProps) => {
  const numericId = Number((await params).id);
  if (!Number.isInteger(numericId) || numericId < 1) notFound();
  return <CustomerEditView id={numericId} />;
};

export default CustomerPage;
