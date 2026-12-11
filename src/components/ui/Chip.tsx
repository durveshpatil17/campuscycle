import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

interface ChipProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  subtle?: string;
}

export const Chip: React.FC<ChipProps> = ({
  selected = false,
  disabled = false,
  subtle,
  className,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <motion.button
      type={type}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ duration: 0.12 }}
      disabled={disabled}
      className={cn(
        'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 py-2 text-[14px] font-medium transition-colors cursor-pointer select-none border',
        selected
          ? 'bg-forest text-white border-forest shadow-sm'
          : disabled
          ? 'bg-border/40 text-ink-subtle border-border/60 cursor-not-allowed line-through'
          : 'bg-surface text-ink border-border hover:border-forest/40 hover:bg-sage-50',
        className
      )}
      {...(rest as Record<string, unknown>)}
    >
      <span>{children}</span>
      {subtle && (
        <span
          className={cn(
            'text-[11px] font-normal no-underline',
            selected ? 'text-white/80' : 'text-ink-subtle'
          )}
        >
          {subtle}
        </span>
      )}
    </motion.button>
  );
};
