import { ADMIN_ENDPOINTS } from '@/constants/apiConstants';
import type { Admin } from '@/types/auth';
import { apiClient, parseApiError, parseApiResponse } from '../api/apiClient';

export const authService = {
  async loginAdmin(email: string, password: string): Promise<{ admin: Admin }> {
    try {
      const body = await apiClient.post(ADMIN_ENDPOINTS.LOGIN_ADMIN, { email, password });
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async logoutAdmin(): Promise<void> {
    try {
      await apiClient.post(ADMIN_ENDPOINTS.LOGOUT_ADMIN);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async getCurrentAdmin(): Promise<{ admin: Admin }> {
    try {
      const body = await apiClient.get(ADMIN_ENDPOINTS.GET_CURRENT_ADMIN);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
