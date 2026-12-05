'use client';

import { useCallback, useEffect, useState } from 'react';
import { toApiError, type ApiError } from '@/services';

interface Result<T> {
  load: () => Promise<T>;
  attempt: number;
  data?: T;
  error?: ApiError;
}

export const useApi = <T>(load: () => Promise<T>) => {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result<T>>();

  useEffect(() => {
    let active = true;
    load().then(
      (data) => active && setResult({ load, attempt, data }),
      (error: unknown) => active && setResult({ load, attempt, error: toApiError(error) })
    );
    return () => {
      active = false;
    };
  }, [load, attempt]);

  const loading = result?.load !== load || result.attempt !== attempt;
  return {
    data: result?.data,
    error: loading ? undefined : result?.error,
    loading,
    reload: useCallback(() => setAttempt((count) => count + 1), []),
  };
};
