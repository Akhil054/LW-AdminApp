import { CUSTOMER_ENDPOINTS } from '@/constants/apiConstants';
import type { Customer, CustomerInput, CustomerStatus } from '@/types/customer';
import { apiClient, parseApiError, parseApiResponse } from '../api/apiClient';

export const customerService = {
  async listCustomers(): Promise<{ items: Customer[] }> {
    try {
      const body = await apiClient.get(CUSTOMER_ENDPOINTS.LIST_CUSTOMERS);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async getCustomer(id: number): Promise<{ customer: Customer }> {
    try {
      const body = await apiClient.get(CUSTOMER_ENDPOINTS.GET_CUSTOMER(id));
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async createCustomer(
    payload: CustomerInput & { status: CustomerStatus }
  ): Promise<{ customer: Customer }> {
    try {
      const body = await apiClient.post(CUSTOMER_ENDPOINTS.CREATE_CUSTOMER, payload);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async updateCustomer(id: number, payload: CustomerInput): Promise<{ customer: Customer }> {
    try {
      const body = await apiClient.put(CUSTOMER_ENDPOINTS.UPDATE_CUSTOMER(id), payload);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async changeCustomerStatus(id: number, status: CustomerStatus): Promise<{ customer: Customer }> {
    try {
      const body = await apiClient.patch(CUSTOMER_ENDPOINTS.CHANGE_CUSTOMER_STATUS(id), {
        status,
      });
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async uploadCustomerLogo(id: number, contentBase64: string): Promise<{ customer: Customer }> {
    try {
      const body = await apiClient.put(CUSTOMER_ENDPOINTS.UPLOAD_CUSTOMER_LOGO(id), {
        contentBase64,
      });
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async removeCustomerLogo(id: number): Promise<{ customer: Customer }> {
    try {
      const body = await apiClient.delete(CUSTOMER_ENDPOINTS.REMOVE_CUSTOMER_LOGO(id));
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async deleteCustomer(id: number): Promise<void> {
    try {
      await apiClient.delete(CUSTOMER_ENDPOINTS.DELETE_CUSTOMER(id));
    } catch (error) {
      throw parseApiError(error);
    }
  },

  logoUrl: (customer: Pick<Customer, 'id' | 'logoVersion'>): string | null =>
    customer.logoVersion
      ? apiClient.url(CUSTOMER_ENDPOINTS.GET_CUSTOMER_LOGO(customer.id, customer.logoVersion))
      : null,
};
