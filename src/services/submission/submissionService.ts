import { ADMIN_ENDPOINTS, SUBMISSION_ENDPOINTS } from '@/constants/apiConstants';
import type { ListResult, Reply, SubmissionDetail, SubmissionPath } from '@/types/submission';
import { apiClient, parseApiError, parseApiResponse } from '../api/apiClient';

export const submissionService = {
  async listSubmissions(path: SubmissionPath, query: string): Promise<ListResult> {
    try {
      const body = await apiClient.get(`${SUBMISSION_ENDPOINTS[path].LIST}?${query}`);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async getSubmission(path: SubmissionPath, id: number): Promise<SubmissionDetail> {
    try {
      const body = await apiClient.get(SUBMISSION_ENDPOINTS[path].GET(id));
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async changeSubmissionStatus(
    path: SubmissionPath,
    id: number,
    payload: { status: string; note?: string }
  ): Promise<{ status: string }> {
    try {
      const body = await apiClient.patch(SUBMISSION_ENDPOINTS[path].CHANGE_STATUS(id), payload);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async sendReply(
    path: SubmissionPath,
    id: number,
    payload: { subject: string; body: string }
  ): Promise<{ reply: Reply }> {
    try {
      const body = await apiClient.post(SUBMISSION_ENDPOINTS[path].SEND_REPLY(id), payload);
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async retryReply(path: SubmissionPath, id: number, replyId: number): Promise<{ reply: Reply }> {
    try {
      const body = await apiClient.post(SUBMISSION_ENDPOINTS[path].RETRY_REPLY(id, replyId));
      return parseApiResponse(body);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  async markSubmissionsSeen(path: SubmissionPath): Promise<void> {
    try {
      await apiClient.post(SUBMISSION_ENDPOINTS[path].MARK_SEEN);
    } catch (error) {
      throw parseApiError(error);
    }
  },

  getExportSubmissionsCsvUrl: (path: SubmissionPath, query: string): string =>
    apiClient.url(`${SUBMISSION_ENDPOINTS[path].EXPORT_CSV}?${query}`),

  getDownloadResumeUrl: (id: number, view = false): string =>
    apiClient.url(ADMIN_ENDPOINTS.DOWNLOAD_RESUME(id, view)),
};
