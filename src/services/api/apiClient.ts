import axios, { isAxiosError } from 'axios';
import { z } from 'zod';
import { MESSAGES } from '@/constants/appConstants';
import { ROUTES } from '@/constants/routeConstants';
import { ADMIN_ENDPOINTS, API_BASE, API_CONFIG, HTTP_STATUS } from '@/constants/apiConstants';
import type { FieldErrors } from '@/types/forms';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly body: unknown
  ) {
    super(`Request failed with status ${status}`);
    this.name = 'HttpError';
  }
}

export class NetworkError extends Error {
  constructor() {
    super('Network request failed');
    this.name = 'NetworkError';
  }
}

export class InvalidResponseError extends Error {
  constructor() {
    super('Unexpected response from server');
    this.name = 'InvalidResponseError';
  }
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors: FieldErrors = {}
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const httpClient = axios.create({
  baseURL: API_BASE,
  timeout: API_CONFIG.TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
});

const goToLogin = () => {
  const next = `${window.location.pathname}${window.location.search}`;
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign(`${ROUTES.LOGIN}?next=${encodeURIComponent(next)}`);
};

httpClient.interceptors.response.use(undefined, (error: unknown) => {
  if (
    isAxiosError(error) &&
    error.response?.status === HTTP_STATUS.UNAUTHORIZED &&
    error.config?.url !== ADMIN_ENDPOINTS.LOGIN_ADMIN
  ) {
    goToLogin();
  }
  return Promise.reject(error);
});

const toAppError = (error: unknown): Error => {
  if (isAxiosError(error)) {
    return error.response
      ? new HttpError(error.response.status, error.response.data)
      : new NetworkError();
  }
  return new NetworkError();
};

const send = async (run: () => Promise<{ data: unknown }>): Promise<unknown> => {
  try {
    const response = await run();
    return response.data;
  } catch (error) {
    throw toAppError(error);
  }
};

export const apiClient = {
  get: (endpoint: string) => send(() => httpClient.get<unknown>(endpoint)),
  post: (endpoint: string, body?: unknown) => send(() => httpClient.post<unknown>(endpoint, body)),
  put: (endpoint: string, body: unknown) => send(() => httpClient.put<unknown>(endpoint, body)),
  patch: (endpoint: string, body: unknown) => send(() => httpClient.patch<unknown>(endpoint, body)),
  delete: (endpoint: string) => send(() => httpClient.delete<unknown>(endpoint)),
  url: (endpoint: string) => `${API_BASE}${endpoint}`,
};

const successEnvelopeSchema = z.object({
  success: z.literal(true),
  data: z.unknown().optional(),
});

export const parseApiResponse = <T>(body: unknown): T => {
  const parsed = successEnvelopeSchema.safeParse(body);
  if (!parsed.success) throw new InvalidResponseError();
  return parsed.data.data as T;
};

const errorEnvelopeSchema = z.object({
  message: z.string().optional(),
  errors: z.array(z.object({ field: z.string(), message: z.string() })).optional(),
});

export const parseApiError = (error: unknown): ApiError => {
  if (error instanceof ApiError) return error;
  if (error instanceof NetworkError) return new ApiError(0, MESSAGES.NETWORK);
  if (!(error instanceof HttpError)) return new ApiError(0, MESSAGES.UNKNOWN);
  const body = errorEnvelopeSchema.safeParse(error.body);
  const fieldErrors: FieldErrors = {};
  for (const { field, message } of body.success ? (body.data.errors ?? []) : []) {
    if (!(field in fieldErrors)) fieldErrors[field] = message;
  }
  const message = (body.success && body.data.message) || MESSAGES.UNKNOWN;
  return new ApiError(error.status, message, fieldErrors);
};

export const toApiError = parseApiError;
