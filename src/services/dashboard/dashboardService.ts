import { ADMIN_ENDPOINTS } from '@/constants/apiConstants';
import type { TypeSummary } from '@/types/submission';
import { apiClient, parseApiError, parseApiResponse } from '../api/apiClient';

export const dashboardService = {
  async getDashboardSummary(): Promise<{ types: TypeSummary[] }> {
    try {
      const body = await apiClient.get(ADMIN_ENDPOINTS.GET_DASHBOARD_SUMMARY);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
