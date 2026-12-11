import React from 'react';
import { Coins, Layers } from 'lucide-react';
import { CATEGORIES, CATEGORY_MAP, CategoryId } from '../../data/seed';
import { MIXED_BUNDLE_BONUS, POINTS_RATE_TABLE } from '../../lib/rewards';
import { Sheet } from './Sheet';
import { Card } from './Card';

interface PointsInfoSheetProps {
  open: boolean;
  onClose: () => void;
  focusCategory?: CategoryId;
}

export const PointsInfoSheet: React.FC<PointsInfoSheetProps> = ({
  open,
  onClose,
  focusCategory,
}) => {
  const orderedCategories = focusCategory
    ? [
        CATEGORY_MAP[focusCategory],
        ...CATEGORIES.filter((c) => c.id !== focusCategory),
      ]
    : CATEGORIES;

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="How Cycle Points work"
      subtitle="Higher reuse value earns more; recycling still counts."
    >
      <div className="space-y-4">
        <Card tone="sage" padding="md" className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-white">
            <Layers className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <p className="text-[13.5px] font-semibold text-ink">
              Mixed bundle bonus: +{MIXED_BUNDLE_BONUS} points
            </p>
            <p className="mt-0.5 text-[12.5px] text-ink-muted leading-snug">
              Include items from 2 or more categories in one pickup request to
              earn an extra {MIXED_BUNDLE_BONUS} points.
            </p>
          </div>
        </Card>

        <div className="space-y-2.5">
          {orderedCategories.map((cat) => {
            const rates = POINTS_RATE_TABLE[cat.id];
            const isFocused = cat.id === focusCategory;
            return (
              <Card
                key={cat.id}
                tone="white"
                padding="sm"
                className={
                  isFocused
                    ? 'border-forest/50 bg-sage-50/40'
                    : undefined
                }
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-[14px] font-semibold text-ink">
                    {cat.label}
                  </p>
                  {isFocused && (
                    <span className="rounded-full bg-sage-100 px-2 py-0.5 text-[11px] font-medium text-forest">
                      Selected
                    </span>
                  )}
                </div>

                {cat.id === 'other' ? (
                  <p className="text-[12.5px] text-ink-muted">
                    Flat <span className="font-semibold text-forest">10 pts</span>{' '}
                    per unit estimate; final points set by campus team at pickup.
                  </p>
                ) : (
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(rates).map(([cond, pts]) => (
                      <div
                        key={cond}
                        className="rounded-[12px] bg-bg px-2.5 py-2 text-center border border-border/60"
                      >
                        <p className="text-[11px] text-ink-muted">{cond}</p>
                        <p className="mt-0.5 text-[13.5px] font-semibold text-forest">
                          {pts} pts
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div className="flex items-start gap-2.5 rounded-[16px] bg-surface border border-border/70 p-3.5 text-[12.5px] text-ink-muted">
          <Coins className="h-4 w-4 text-forest shrink-0 mt-0.5" strokeWidth={1.75} />
          <p>
            Points start as <strong className="text-ink">Pending</strong>, may be
            adjusted by the campus team at collection, and are credited to your
            balance once status reaches <strong className="text-ink">Completed</strong>.
          </p>
        </div>
      </div>
    </Sheet>
  );
};
