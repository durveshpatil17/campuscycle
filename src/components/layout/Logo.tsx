import React from 'react';
import { RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

interface LogoProps {
  compact?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ compact = false, className }) => {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white shadow-sm">
        <RefreshCw className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <div className="flex flex-col leading-none">
        <span className="font-display text-[19px] font-medium tracking-tight text-ink">
          CampusCycle
        </span>
        {!compact && (
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-ink-muted">
            SIC · Pune
          </span>
        )}
      </div>
    </div>
  );
};
