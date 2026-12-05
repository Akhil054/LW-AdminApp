import type { ReactNode } from 'react';
import { AdminShell } from '@/components/layout/AdminShell';

const PanelLayout = ({ children }: { children: ReactNode }) => <AdminShell>{children}</AdminShell>;

export default PanelLayout;
