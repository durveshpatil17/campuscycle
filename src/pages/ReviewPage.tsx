import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Coins,
  MapPin,
  Pencil,
  User,
} from 'lucide-react';
import { CATEGORY_MAP, PickupRequest } from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import { calculateRequestEstimate } from '../lib/rewards';
import { formatShortDate, getTimeSlotLabel } from '../lib/utils';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Stepper } from '../components/ui/Stepper';
import { StatusBadge } from '../components/ui/StatusBadge';
import { AnimatedCheckmark } from '../components/ui/AnimatedCheckmark';

export const ReviewPage: React.FC = () => {
  const navigate = useNavigate();
  const student = useCampusStore((s) => s.student);
  const draft = useCampusStore((s) => s.draft);
  const submitRequest = useCampusStore((s) => s.submitRequest);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<PickupRequest | null>(null);

  if (!student) return null;

  if (createdRequest) {
    return (
      <MobileShell>
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center"
        >
          <AnimatedCheckmark />

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <StatusBadge status="Pending" />
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 border border-sage-200 px-3 py-0.5 text-[12px] font-semibold text-forest">
              <Coins className="h-3.5 w-3.5" strokeWidth={1.75} />
              Up to {createdRequest.points.estimatedTotal} points once collected
            </span>
          </div>

          <h1 className="mt-4 font-display text-[28px] font-medium text-ink leading-tight">
            Pickup request received
          </h1>
          <p className="mt-1.5 text-[14px] font-semibold tracking-wider text-forest">
            ID: {createdRequest.id}
          </p>
          <p className="mt-2.5 max-w-[310px] text-[14.5px] leading-relaxed text-ink-muted">
            Our campus team will confirm your {formatShortDate(createdRequest.pickupDate)}{' '}
            slot at {createdRequest.pickupSpot} shortly.
          </p>

          <Card tone="sage" padding="md" className="mt-6 w-full text-left space-y-1.5">
            <p className="text-[12.5px] font-medium text-forest">
              Scheduled window
            </p>
            <p className="text-[14px] font-semibold text-ink">
              {formatShortDate(createdRequest.pickupDate)} ·{' '}
              {getTimeSlotLabel(createdRequest.timeSlot)}
            </p>
            <p className="text-[13px] text-ink-muted">
              {createdRequest.pickupSpot}
            </p>
          </Card>

          <div className="mt-7 w-full space-y-2.5">
            <Button
              variant="accent"
              size="lg"
              fullWidth
              onClick={() => navigate(`/requests?open=${createdRequest.id}`)}
            >
              Track request
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
            <Button
              variant="ghost"
              fullWidth
              onClick={() => navigate('/home')}
            >
              Back to Home
            </Button>
          </div>
        </motion.div>
      </MobileShell>
    );
  }

  if (draft.items.length === 0 || !draft.timeSlot) {
    return (
      <MobileShell>
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="font-display text-[24px] font-medium text-ink">
            Incomplete pickup details
          </h1>
          <p className="mt-2 text-[14px] text-ink-muted">
            Please add items and choose a pickup time before reviewing.
          </p>
          <div className="mt-6 w-full">
            <Button
              variant="primary"
              fullWidth
              onClick={() => navigate('/request/item')}
            >
              Go to Item Details
            </Button>
          </div>
        </div>
      </MobileShell>
    );
  }

  const estimateSummary = calculateRequestEstimate(draft.items);

  const handleConfirm = () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setTimeout(() => {
      const created = submitRequest();
      setIsSubmitting(false);
      if (created) {
        setCreatedRequest(created);
      }
    }, 450);
  };

  return (
    <MobileShell>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-bg/95 backdrop-blur-md px-4 py-3 border-b border-border/60">
        <button
          type="button"
          onClick={() => navigate('/request/schedule')}
          aria-label="Back to Schedule"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
        </button>
        <div className="flex-1 pr-2">
          <Stepper
            currentStep={3}
            totalSteps={3}
            labels={['Item details', 'Schedule', 'Review']}
          />
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 px-5 pt-5 pb-36 space-y-4"
      >
        <div>
          <h1 className="font-display text-[25px] font-medium text-ink leading-tight">
            Review pickup request
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-muted">
            Double-check your items and collection window before submitting.
          </p>
        </div>

        {/* Student Summary */}
        <Card tone="white" padding="md">
          <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-forest mb-2">
            <User className="h-3.5 w-3.5" strokeWidth={1.75} />
            Student
          </div>
          <p className="text-[15px] font-semibold text-ink">{student.fullName}</p>
          <p className="mt-0.5 text-[13px] text-ink-muted">
            {student.institute} · PRN {student.prn}
          </p>
          <p className="mt-0.5 text-[13px] text-ink-muted">{student.residence}</p>
        </Card>

        {/* Items + Per-Item Points */}
        <Card tone="white" padding="md" className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-forest">
              Items ({draft.items.length})
            </span>
            <button
              type="button"
              onClick={() => navigate('/request/item')}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-forest hover:underline cursor-pointer"
            >
              <Pencil className="h-3 w-3" strokeWidth={1.75} />
              Edit
            </button>
          </div>
          <div className="divide-y divide-border/70">
            {draft.items.map((item) => {
              const meta = CATEGORY_MAP[item.category];
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <img
                    src={item.imageUrl || meta.image}
                    alt={item.name}
                    className="h-12 w-12 shrink-0 rounded-[12px] object-cover bg-sage-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-medium text-ink truncate">
                      {item.name}
                    </p>
                    <p className="text-[12.5px] text-ink-muted">
                      {meta.shortLabel} · Qty {item.quantity} · {item.condition}
                    </p>
                  </div>
                  <span className="shrink-0 text-[13px] font-semibold text-forest">
                    +{item.estimatedPoints} pts
                  </span>
                </div>
              );
            })}
          </div>

          {/* Points Breakdown */}
          <div className="border-t border-border/80 pt-3 space-y-1.5 text-[13px]">
            {estimateSummary.bundleBonus > 0 && (
              <div className="flex items-center justify-between text-ink-muted">
                <span>Mixed bundle bonus (2+ categories)</span>
                <span className="font-medium text-forest">
                  +{estimateSummary.bundleBonus} pts
                </span>
              </div>
            )}
            <div className="flex items-center justify-between pt-0.5">
              <div>
                <p className="font-semibold text-ink">Total Cycle Points</p>
                <p className="text-[11.5px] text-ink-muted">
                  Estimated, confirmed after pickup
                </p>
              </div>
              <span className="font-display text-[20px] font-medium text-forest">
                +{estimateSummary.total} pts
              </span>
            </div>
          </div>
        </Card>

        {/* Schedule Summary */}
        <Card tone="sage" padding="md" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-wider text-forest">
              Collection Slot
            </span>
            <button
              type="button"
              onClick={() => navigate('/request/schedule')}
              className="inline-flex items-center gap-1 text-[12.5px] font-medium text-forest hover:underline cursor-pointer"
            >
              <Pencil className="h-3 w-3" strokeWidth={1.75} />
              Change
            </button>
          </div>

          <div className="space-y-1.5 text-[13.5px] text-ink">
            <p className="flex items-center gap-2 font-medium">
              <MapPin className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              {draft.pickupSpot}
            </p>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              {formatShortDate(draft.pickupDate)}
            </p>
            <p className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
              {getTimeSlotLabel(draft.timeSlot)}
            </p>
          </div>

          {draft.instructions.trim() && (
            <p className="pt-1 border-t border-sage-200/80 text-[12.5px] text-ink-muted">
              Note: {draft.instructions}
            </p>
          )}
        </Card>
      </motion.div>

      {/* Sticky Bottom Actions */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 bg-gradient-to-t from-bg via-bg/95 to-transparent px-5 pt-4 pb-3 space-y-2">
        <Button
          variant="accent"
          size="lg"
          fullWidth
          loading={isSubmitting}
          disabled={isSubmitting}
          onClick={handleConfirm}
        >
          {isSubmitting ? 'Submitting request...' : 'Confirm Pickup Request'}
        </Button>
        <Button
          variant="secondary"
          size="md"
          fullWidth
          disabled={isSubmitting}
          onClick={() => navigate('/request/item')}
        >
          Edit Details
        </Button>
      </div>
    </MobileShell>
  );
};
