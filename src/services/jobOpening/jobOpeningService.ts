import { JOB_OPENING_ENDPOINTS } from '@/constants/apiConstants';
import type { JobOpening, JobOpeningInput, JobOpeningStatus } from '@/types/jobOpening';
import { apiClient, parseApiError, parseApiResponse } from '../api/apiClient';

export const jobOpeningService = {
  async listJobOpenings(): Promise<{ items: JobOpening[] }> {
    try {
      const body = await apiClient.get(JOB_OPENING_ENDPOINTS.LIST_JOB_OPENINGS);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async getJobOpening(id: number): Promise<{ opening: JobOpening }> {
    try {
      const body = await apiClient.get(JOB_OPENING_ENDPOINTS.GET_JOB_OPENING(id));
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async createJobOpening(
    payload: JobOpeningInput & { status: JobOpeningStatus }
  ): Promise<{ opening: JobOpening }> {
    try {
      const body = await apiClient.post(JOB_OPENING_ENDPOINTS.CREATE_JOB_OPENING, payload);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async updateJobOpening(id: number, payload: JobOpeningInput): Promise<{ opening: JobOpening }> {
    try {
      const body = await apiClient.put(JOB_OPENING_ENDPOINTS.UPDATE_JOB_OPENING(id), payload);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async changeJobOpeningStatus(
    id: number,
    status: JobOpeningStatus
  ): Promise<{ opening: JobOpening }> {
    try {
      const body = await apiClient.patch(JOB_OPENING_ENDPOINTS.CHANGE_JOB_OPENING_STATUS(id), {
        status,
      });
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async deleteJobOpening(id: number): Promise<void> {
    try {
      await apiClient.delete(JOB_OPENING_ENDPOINTS.DELETE_JOB_OPENING(id));
    } catch (error) {
      throw parseApiError(error);
    }
  },
};
