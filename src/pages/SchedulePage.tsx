import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { PICKUP_SPOTS, TIME_SLOTS, TimeSlotId } from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import {
  cn,
  getDateChips,
  getSlotRemainingCapacity,
} from '../lib/utils';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Stepper } from '../components/ui/Stepper';

export const SchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const draft = useCampusStore((s) => s.draft);
  const requests = useCampusStore((s) => s.requests);
  const updateDraftSchedule = useCampusStore((s) => s.updateDraftSchedule);

  const dates = getDateChips(7);

  if (draft.items.length === 0) {
    return (
      <MobileShell>
        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="font-display text-[24px] font-medium text-ink">
            Add an item first
          </h1>
          <p className="mt-2 text-[14px] text-ink-muted">
            Tell us what you&apos;d like collected before choosing a pickup slot.
          </p>
          <div className="mt-6 w-full">
            <Button
              variant="primary"
              fullWidth
              onClick={() => navigate('/request/item')}
            >
              Add Item Details
            </Button>
          </div>
        </div>
      </MobileShell>
    );
  }

  const handleDateSelect = (dateIso: string) => {
    // Clear selected slot if it's full on the newly selected date
    let nextSlot: TimeSlotId | null = draft.timeSlot;
    if (nextSlot && getSlotRemainingCapacity(requests, dateIso, nextSlot) === 0) {
      nextSlot = null;
    }
    updateDraftSchedule({ pickupDate: dateIso, timeSlot: nextSlot });
  };

  const canProceed = Boolean(draft.pickupSpot && draft.pickupDate && draft.timeSlot);

  return (
    <MobileShell>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-bg/95 backdrop-blur-md px-4 py-3 border-b border-border/60">
        <button
          type="button"
          onClick={() => navigate('/request/item')}
          aria-label="Back to Item Details"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 cursor-pointer"
        >
          <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
        </button>
        <div className="flex-1 pr-2">
          <Stepper
            currentStep={2}
            totalSteps={3}
            labels={['Item details', 'Schedule', 'Review']}
          />
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="flex-1 px-5 pt-5 pb-28 space-y-6"
      >
        <div>
          <h1 className="font-display text-[25px] font-medium text-ink leading-tight">
            Where and when should we meet?
          </h1>
          <p className="mt-1 text-[13.5px] text-ink-muted">
            Pick a campus collection point and an open two-hour window.
          </p>
        </div>

        {/* Pickup Spot */}
        <div>
          <span className="block text-[13px] font-medium text-ink mb-2.5">
            Pickup spot
          </span>
          <div className="flex flex-wrap gap-2">
            {PICKUP_SPOTS.map((spot) => (
              <Chip
                key={spot}
                selected={draft.pickupSpot === spot}
                onClick={() => updateDraftSchedule({ pickupSpot: spot })}
                className="justify-start"
              >
                <MapPin className="inline h-3.5 w-3.5 mr-1 -mt-0.5" strokeWidth={1.75} />
                {spot}
              </Chip>
            ))}
          </div>
        </div>

        {/* Horizontal Future-Date Strip */}
        <div>
          <span className="block text-[13px] font-medium text-ink mb-2.5">
            Pickup date
          </span>
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
            {dates.map((d) => {
              const selected = draft.pickupDate === d.iso;
              return (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => handleDateSelect(d.iso)}
                  className={cn(
                    'flex min-w-[68px] min-h-[76px] shrink-0 flex-col items-center justify-center rounded-[20px] border px-3 py-2 transition-colors cursor-pointer',
                    selected
                      ? 'bg-forest text-white border-forest shadow-sm'
                      : 'bg-surface text-ink border-border hover:border-forest/40'
                  )}
                >
                  <span
                    className={cn(
                      'text-[11px] font-medium uppercase tracking-wider',
                      selected ? 'text-white/80' : 'text-ink-subtle'
                    )}
                  >
                    {d.weekday}
                  </span>
                  <span className="mt-0.5 font-display text-[21px] font-medium leading-none">
                    {d.dayNum}
                  </span>
                  <span
                    className={cn(
                      'mt-0.5 text-[11px]',
                      selected ? 'text-white/80' : 'text-ink-muted'
                    )}
                  >
                    {d.month}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        <div>
          <div className="flex items-baseline justify-between mb-2.5">
            <span className="text-[13px] font-medium text-ink">Time slot</span>
            <span className="text-[12px] text-ink-subtle">2-hour arrival window</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {TIME_SLOTS.map((slot) => {
              const remaining = getSlotRemainingCapacity(
                requests,
                draft.pickupDate,
                slot.id
              );
              const isFull = remaining === 0;
              const selected = draft.timeSlot === slot.id;
              return (
                <Chip
                  key={slot.id}
                  selected={selected}
                  disabled={isFull}
                  subtle={isFull ? 'Full' : `${remaining} left`}
                  onClick={() => updateDraftSchedule({ timeSlot: slot.id })}
                  className="justify-between px-4"
                >
                  {slot.id === '10-12' ? '10–12 AM' : `${slot.label} PM`}
                </Chip>
              );
            })}
          </div>
        </div>

        {/* Optional Instructions */}
        <div>
          <label
            htmlFor="pickup-instructions"
            className="block text-[13px] font-medium text-ink mb-1.5"
          >
            Pickup instructions{' '}
            <span className="text-ink-subtle font-normal">(optional)</span>
          </label>
          <textarea
            id="pickup-instructions"
            rows={2}
            value={draft.instructions}
            onChange={(e) => updateDraftSchedule({ instructions: e.target.value })}
            placeholder="e.g. Near hostel reception desk, call when outside"
            className="w-full rounded-[16px] border border-border bg-surface p-3.5 text-[16px] text-ink placeholder:text-ink-subtle resize-none"
          />
        </div>
      </motion.div>

      {/* Sticky Bottom CTA */}
      <div className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 bg-gradient-to-t from-bg via-bg/95 to-transparent px-5 pt-4 pb-3">
        <Button
          variant="accent"
          size="lg"
          fullWidth
          disabled={!canProceed}
          onClick={() => navigate('/request/review')}
        >
          Review Request
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </div>
    </MobileShell>
  );
};
