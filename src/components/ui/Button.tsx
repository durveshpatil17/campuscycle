import React from 'react';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export type ButtonVariant = 'primary' | 'accent' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  loading?: boolean;
  size?: 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-forest text-white hover:bg-forest-hover shadow-sm disabled:bg-forest/40 disabled:text-white/80',
  accent:
    'bg-accent text-white hover:bg-accent-hover shadow-sm disabled:bg-accent/40 disabled:text-white/80',
  secondary:
    'bg-sage-100 text-forest hover:bg-sage-200/70 border border-sage-200/80 disabled:opacity-50',
  ghost:
    'bg-transparent text-ink hover:bg-sage-100/70 disabled:opacity-40',
  danger:
    'bg-danger/10 text-danger hover:bg-danger/15 border border-danger/20 disabled:opacity-40',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  fullWidth = false,
  loading = false,
  size = 'md',
  className,
  disabled,
  children,
  type = 'button',
  ...rest
}) => {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.14, ease: 'easeOut' }}
      disabled={isDisabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors cursor-pointer select-none',
        'disabled:cursor-not-allowed',
        size === 'lg' ? 'min-h-[50px] px-6 text-[15px]' : 'min-h-[44px] px-5 text-[14px]',
        fullWidth && 'w-full',
        VARIANT_CLASSES[variant],
        className
      )}
      {...(rest as Record<string, unknown>)}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />}
      {children}
    </motion.button>
  );
};
