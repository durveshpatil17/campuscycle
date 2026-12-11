import React from 'react';
import { cn } from '../../lib/utils';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: 'white' | 'sage' | 'cream';
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const TONE_MAP = {
  white: 'bg-surface border border-border/80 shadow-card',
  sage: 'bg-sage-50 border border-sage-200/80',
  cream: 'bg-bg border border-border',
};

const PADDING_MAP = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4',
  lg: 'p-5',
};

export const Card: React.FC<CardProps> = ({
  tone = 'white',
  padding = 'md',
  className,
  children,
  ...rest
}) => {
  return (
    <div
      className={cn(
        'rounded-[22px]',
        TONE_MAP[tone],
        PADDING_MAP[padding],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};
