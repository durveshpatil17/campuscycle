import React from 'react';
import { RequestStatus } from '../../data/seed';
import { cn } from '../../lib/utils';

const STATUS_STYLES: Record<RequestStatus, string> = {
  Pending: 'bg-[#FDF3E3] text-[#8F5312] border-[#F3DFB9]',
  Confirmed: 'bg-sage-100 text-forest border-sage-200',
  Assigned: 'bg-[#E9F2EE] text-[#14532D] border-[#C5DDD0]',
  'Picked Up': 'bg-[#E3EDE8] text-[#0F3F22] border-[#B6D1C2]',
  Completed: 'bg-forest text-white border-forest',
  Cancelled: 'bg-[#F7ECEA] text-danger border-[#E7C9C4]',
};

interface StatusBadgeProps {
  status: RequestStatus;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, className }) => {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[12px] font-medium whitespace-nowrap',
        STATUS_STYLES[status],
        className
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          status === 'Completed'
            ? 'bg-white'
            : status === 'Cancelled'
            ? 'bg-danger'
            : status === 'Pending'
            ? 'bg-amber'
            : 'bg-forest'
        )}
      />
      {status}
    </span>
  );
};
