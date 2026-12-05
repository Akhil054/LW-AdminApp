'use client';

import { create } from 'zustand';
import { dashboardService } from '@/services';
import type { Admin } from '@/types/auth';
import type { SubmissionPath, TypeSummary } from '@/types/submission';

interface AdminState {
  admin: Admin | null;
  summary: TypeSummary[] | null;
  setAdmin: (admin: Admin | null) => void;
  refreshSummary: () => Promise<void>;
}

export const useAdminZustand = create<AdminState>((set) => ({
  admin: null,
  summary: null,
  setAdmin: (admin) => set({ admin }),
  refreshSummary: async () => {
    const { types } = await dashboardService.getDashboardSummary();
    set({ summary: types });
  },
}));

export const useTypeSummary = (path: SubmissionPath): TypeSummary | undefined =>
  useAdminZustand((state) => state.summary?.find((type) => type.path === path));

export const useCanEdit = (): boolean => useAdminZustand((state) => state.admin?.role === 'ADMIN');
