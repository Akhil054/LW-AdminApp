'use client';

import Image from 'next/image';
import type { ChangeEvent, ReactNode } from 'react';
import { CUSTOMER_LIMITS, LOGO_ACCEPT } from '@/constants/customerConstants';
import { describedBy } from '@/components/ui/Field';
import { Icon } from '@/components/ui/Icon';
import { readLogoFile, type LogoFile } from '@/utils/logoFile';

interface LogoPickerProps {
  id: string;
  src: string | null;
  error?: string;
  disabled?: boolean;
  onPick: (logo: LogoFile) => void;
  onError: (message: string) => void;
  children?: ReactNode;
}

const HINT = `PNG, JPEG or WebP, up to ${CUSTOMER_LIMITS.LOGO_MAX_BYTES / 1024} KB. A wide logo on a transparent or white background looks best.`;

export const LogoPicker = ({
  id,
  src,
  error,
  disabled = false,
  onPick,
  onError,
  children,
}: LogoPickerProps) => {
  const onChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const result = await readLogoFile(file);
    input.value = '';
    if (result.ok) onPick(result.logo);
    else onError(result.message);
  };

  return (
    <div className="space-y-3">
      <div className="flex h-24 w-48 items-center justify-center rounded-input border border-border bg-white p-2">
        {src ? (
          <Image
            src={src}
            alt="Current logo"
            width={176}
            height={80}
            unoptimized
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="flex flex-col items-center gap-1 text-small text-text-secondary">
            <Icon name="building" size={24} />
            No logo
          </span>
        )}
      </div>
      <div>
        <label htmlFor={id} className="mb-1.5 block text-small font-semibold text-text">
          {src ? 'Replace logo' : 'Logo (optional)'}
        </label>
        <input
          id={id}
          type="file"
          accept={LOGO_ACCEPT}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, HINT, error)}
          onChange={onChange}
          className="block w-full text-small text-text-secondary file:mr-3 file:min-h-10 file:cursor-pointer file:rounded-full file:border-0 file:bg-surface-subtle file:px-4 file:font-semibold file:text-primary file:shadow-neu file:transition-shadow hover:file:shadow-neu-hover active:file:shadow-neu-inset disabled:cursor-not-allowed disabled:opacity-60"
        />
        <p id={`${id}-hint`} className="mt-1.5 text-small text-text-secondary">
          {HINT}
        </p>
        {error && (
          <p id={`${id}-error`} className="mt-1.5 flex gap-1.5 text-small font-medium text-error">
            <Icon name="circleAlert" size={16} className="mt-0.5" />
            {error}
          </p>
        )}
      </div>
      {children}
    </div>
  );
};
