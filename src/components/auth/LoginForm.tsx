'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { ROUTES } from '@/constants/routeConstants';
import { loginSchema } from '@/schemas/loginSchema';
import { validate } from '@/schemas/sharedFieldSchemas';
import { authService, toApiError } from '@/services';
import type { FieldErrors } from '@/types/forms';
import { Button } from '@/components/ui/Button';
import { describedBy, Field, inputClass } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';

const safeNext = (next: string | null) =>
  next?.startsWith('/admin') && !next.startsWith('//') ? next : ROUTES.DASHBOARD;

export const LoginForm = () => {
  const router = useRouter();
  const next = safeNext(useSearchParams().get('next'));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const { data, errors: invalid } = validate(loginSchema, Object.fromEntries(form));
    setErrors(invalid);
    setFormError('');
    if (!data) {
      document.getElementById(`login-${Object.keys(invalid)[0]}`)?.focus();
      return;
    }
    setSubmitting(true);
    try {
      await authService.loginAdmin(data.email, data.password);
      router.replace(next);
    } catch (error) {
      const apiError = toApiError(error);
      setErrors(apiError.fieldErrors);
      setFormError(apiError.message);
      setSubmitting(false);
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} aria-labelledby="login-title" className="space-y-5">
      <h1 id="login-title" className="text-h3">
        Sign in to the admin panel
      </h1>
      <div role="alert">
        {formError && (
          <p className="rounded-input border border-error bg-error-bg p-3 text-small text-text">
            {formError}
          </p>
        )}
      </div>
      <Field id="login-email" label="Email" error={errors.email}>
        <input
          id="login-email"
          name="email"
          type="email"
          autoComplete="username"
          required
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy('login-email', undefined, errors.email)}
          className={inputClass(Boolean(errors.email))}
        />
      </Field>
      <Field id="login-password" label="Password" error={errors.password}>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            autoCapitalize="off"
            spellCheck={false}
            required
            aria-invalid={Boolean(errors.password)}
            aria-describedby={describedBy('login-password', undefined, errors.password)}
            className={inputClass(Boolean(errors.password), 'pr-12')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label="Show password"
            aria-pressed={showPassword}
            aria-controls="login-password"
            className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-input text-text-secondary hover:text-text"
          >
            <Icon name={showPassword ? 'eyeOff' : 'eye'} />
          </button>
        </div>
      </Field>
      <Button type="submit" isLoading={submitting} loadingText="Signing in…" className="w-full">
        Sign in
      </Button>
    </form>
  );
};
