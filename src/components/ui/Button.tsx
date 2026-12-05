import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'link';
export type ButtonSize = 'sm' | 'md';

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-input font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-white shadow-sm hover:bg-primary-hover active:bg-primary-hover',
  secondary:
    'border border-border bg-white text-text shadow-sm hover:border-border-strong hover:bg-surface-subtle',
  link: 'px-0! text-primary underline-offset-4 hover:underline',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-10 px-4 text-small',
  md: 'min-h-11 px-5 text-[0.9375rem]',
};

export const buttonClasses = (
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string
): string => cn(BASE_CLASS, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: IconName;
  isLoading?: boolean;
  loadingText?: string;
  children: ReactNode;
}

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  isLoading = false,
  loadingText,
  disabled,
  className,
  type = 'button',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={buttonClasses(variant, size, className)}
    disabled={disabled || isLoading}
    aria-busy={isLoading || undefined}
    {...props}
  >
    {isLoading ? (
      <>
        <Icon name="loader" className="animate-spin" />
        {loadingText ?? children}
      </>
    ) : (
      <>
        {icon && <Icon name={icon} />}
        {children}
      </>
    )}
  </button>
);
