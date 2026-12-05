const DEFAULT_API_BASE_URL = 'http://localhost:5000';

const readApiBaseUrl = (): string => {
  const value = process.env.API_BASE_URL?.trim() || DEFAULT_API_BASE_URL;
  if (!/^https?:\/\/[^/]+/.test(value)) {
    throw new Error('[LeadWisdom Admin ENV] API_BASE_URL must be an absolute http(s) URL.');
  }
  return value.replace(/\/+$/, '');
};

export const ENV = {
  API_BASE_URL: readApiBaseUrl(),
} as const;
