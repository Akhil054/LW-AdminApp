import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';
import { Icon, type IconName } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'link';
export type ButtonSize = 'sm' | 'md';

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-200 ease-out disabled:cursor-not-allowed';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-primary text-white shadow-neu-primary hover:shadow-neu-primary-hover active:bg-primary-hover active:shadow-neu-primary-inset disabled:opacity-60 disabled:shadow-none',
  secondary:
    'bg-surface-subtle text-primary shadow-neu hover:text-primary-hover hover:shadow-neu-hover active:shadow-neu-inset disabled:text-text-muted disabled:shadow-neu-inset',
  link: 'px-0! text-primary underline-offset-4 hover:underline disabled:text-text-secondary disabled:no-underline',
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
