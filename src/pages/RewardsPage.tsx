import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Coins,
  Gift,
  HelpCircle,
  Lamp,
  Laptop,
  Package,
  Shirt,
  Ticket,
  XCircle,
} from 'lucide-react';
import {
  CATEGORY_MAP,
  CategoryId,
  PickupRequest,
  RedemptionRecord,
  RewardCatalogItem,
} from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import {
  ActivityFeedRow,
  LedgerDateGroup,
  getActivityFeed,
  getEarningsByCategory,
  getLastSixMonthsEarnings,
  getStudentActiveRequests,
  getStudentBalance,
  getStudentEarnedPoints,
  getStudentPendingPoints,
  getStudentRedemptions,
  getStudentSpentPoints,
} from '../lib/pointsSelectors';
import { getLevelInfo } from '../lib/rewards';
import { STATUS_FLOW, cn, formatShortDate, getRequestThumbnail } from '../lib/utils';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Sheet } from '../components/ui/Sheet';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EditorialImage } from '../components/ui/EditorialImage';
import { CountUpNumber } from '../components/ui/CountUpNumber';
import { PointsInfoSheet } from '../components/ui/PointsInfoSheet';
import { AnimatedCheckmark } from '../components/ui/AnimatedCheckmark';

type RewardsTab = 'Track' | 'Rewards' | 'Redemptions';
type ActivityFilter = 'All' | 'Earned' | 'Spent' | 'Pending';

const CATEGORY_ICONS: Record<CategoryId, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  clothes: Shirt,
  electronics: Laptop,
  books: BookOpen,
  household: Lamp,
  other: Package,
};

function formatFeedDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export const RewardsPage: React.FC = () => {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();

  const student = useCampusStore((s) => s.student);
  const requests = useCampusStore((s) => s.requests);
  const ledger = useCampusStore((s) => s.ledger);
  const rewards = useCampusStore((s) => s.rewards);
  const redemptions = useCampusStore((s) => s.redemptions);
  const redeemReward = useCampusStore((s) => s.redeemReward);
  const clearUnreadPointsDot = useCampusStore((s) => s.clearUnreadPointsDot);

  const [tab, setTab] = useState<RewardsTab>('Track');
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>('All');
  const [infoOpen, setInfoOpen] = useState(false);

  // Breakdown sheet for tapped activity row
  const [breakdownRequest, setBreakdownRequest] = useState<PickupRequest | null>(null);

  // Redemption confirmation & success state
  const [confirmReward, setConfirmReward] = useState<RewardCatalogItem | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [redeemedRecord, setRedeemedRecord] = useState<RedemptionRecord | null>(null);

  // Clear notification dot whenever Track tab is active
  useEffect(() => {
    if (tab === 'Track') {
      clearUnreadPointsDot();
    }
  }, [tab, clearUnreadPointsDot]);

  if (!student) return null;

  const balance = getStudentBalance(ledger, student.prn);
  const pendingPoints = getStudentPendingPoints(requests, student.prn);
  const earnedPoints = getStudentEarnedPoints(ledger, student.prn);
  const spentPoints = getStudentSpentPoints(ledger, student.prn);
  const levelInfo = getLevelInfo(balance);

  const activeRequests = getStudentActiveRequests(requests, student.prn);
  const { bars: categoryBars, bundleBonusesTotal } = getEarningsByCategory(
    requests,
    student.prn
  );
  const monthlyBars = getLastSixMonthsEarnings(ledger, student.prn);
  const hasMonthlyData = monthlyBars.some((m) => m.points > 0);

  const allActivity = getActivityFeed(requests, ledger, student.prn);
  const filteredActivity = allActivity.filter((row) => {
    if (activityFilter === 'All') return true;
    if (activityFilter === 'Earned') return row.kind === 'earned';
    if (activityFilter === 'Spent') return row.kind === 'spent';
    return row.kind === 'pending';
  });

  const groupedActivity: Array<{ group: LedgerDateGroup; rows: ActivityFeedRow[] }> = (
    ['Today', 'This week', 'Earlier'] as LedgerDateGroup[]
  )
    .map((group) => ({
      group,
      rows: filteredActivity.filter((r) => r.group === group),
    }))
    .filter((section) => section.rows.length > 0);

  const myRedemptions = getStudentRedemptions(redemptions, student.prn);

  const completedRequests = requests.filter(
    (r) => r.studentPrn === student.prn && r.status === 'Completed'
  );
  const itemsCirculated = completedRequests.reduce(
    (sum, r) => sum + r.items.reduce((iSum, item) => iSum + item.quantity, 0),
    0
  );

  const handleOpenRow = (row: ActivityFeedRow) => {
    if (!row.requestId) return;
    const req = requests.find((r) => r.id === row.requestId);
    if (req) {
      setBreakdownRequest(req);
    }
  };

  const handleConfirmRedeem = () => {
    if (!confirmReward || isRedeeming) return;
    setIsRedeeming(true);
    setTimeout(() => {
      const rec = redeemReward(confirmReward.id);
      setIsRedeeming(false);
      if (rec) {
        setRedeemedRecord(rec);
      }
    }, 350);
  };

  const closeRedeemSheet = () => {
    setConfirmReward(null);
    setRedeemedRecord(null);
    setIsRedeeming(false);
  };

  return (
    <MobileShell>
      {/* Sticky Header + Tabs */}
      <div className="sticky top-0 z-20 bg-bg/95 backdrop-blur-md border-b border-border/60">
        <header className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/home')}
              aria-label="Back to Home"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-sage-100 cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <div>
              <h1 className="font-display text-[22px] font-medium text-ink leading-none">
                Cycle Points
              </h1>
              <p className="mt-1 text-[12px] text-ink-muted">
                {levelInfo.name} · {balance} pts available
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            aria-label="How points work"
            className="inline-flex h-10 items-center gap-1 rounded-full bg-sage-100 px-3 text-[12px] font-medium text-forest hover:bg-sage-200/70 cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            Rates
          </button>
        </header>

        <div className="px-5 pb-3">
          <div className="grid grid-cols-3 gap-1 rounded-full bg-sage-100/80 p-1 border border-sage-200/70">
            {(['Track', 'Rewards', 'Redemptions'] as RewardsTab[]).map((key) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={cn(
                    'min-h-[38px] rounded-full px-2 text-[13px] font-medium transition-all cursor-pointer',
                    active
                      ? 'bg-surface text-forest shadow-sm'
                      : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {key}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* TAB 1: TRACK */}
      {tab === 'Track' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="px-5 py-5 space-y-6"
        >
          {/* 1. Balance Summary Card */}
          <Card tone="white" padding="lg" className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-2.5 py-0.5 text-[12px] font-medium text-forest">
                  <Award className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {levelInfo.name} level
                </span>
                <div className="mt-2.5 flex items-baseline gap-2">
                  <span className="font-display text-[38px] font-medium leading-none text-forest">
                    <CountUpNumber value={balance} />
                  </span>
                  <span className="text-[14px] font-medium text-ink-muted">
                    available points
                  </span>
                </div>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-sage-100 text-forest">
                <Coins className="h-5 w-5" strokeWidth={1.75} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[12.5px] text-ink-muted mb-1.5">
                <span>
                  {levelInfo.nextName
                    ? `${levelInfo.pointsToNext} points to ${levelInfo.nextName}`
                    : 'Canopy tier unlocked (500+ points)'}
                </span>
                <span className="font-semibold text-forest">
                  {levelInfo.progressPercent}%
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-sage-100">
                <motion.div
                  className="h-full rounded-full bg-forest"
                  initial={shouldReduceMotion ? false : { width: 0 }}
                  animate={{ width: `${levelInfo.progressPercent}%` }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] text-ink-subtle">
                <span>Sprout 0</span>
                <span>Sapling 200</span>
                <span>Canopy 500+</span>
              </div>
            </div>
          </Card>

          {/* 2. Three Compact Stat Tiles */}
          <div className="grid grid-cols-3 gap-2.5">
            <Card tone="white" padding="sm">
              <div className="flex items-center gap-1 text-ink-muted">
                <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="text-[11.5px] font-medium">Pending</span>
              </div>
              <p className="mt-1 font-display text-[22px] font-medium text-ink">
                {pendingPoints}
              </p>
            </Card>

            <Card tone="sage" padding="sm">
              <div className="flex items-center gap-1 text-forest">
                <ArrowDownCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="text-[11.5px] font-medium">Earned</span>
              </div>
              <p className="mt-1 font-display text-[22px] font-medium text-forest">
                {earnedPoints}
              </p>
            </Card>

            <Card tone="white" padding="sm">
              <div className="flex items-center gap-1 text-ink-muted">
                <Gift className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="text-[11.5px] font-medium">Spent</span>
              </div>
              <p className="mt-1 font-display text-[22px] font-medium text-ink">
                {spentPoints}
              </p>
            </Card>
          </div>

          {/* 3. In Progress Section */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[19px] font-medium text-ink">
                In progress
              </h2>
              <span className="text-[12px] text-ink-muted">
                {pendingPoints > 0
                  ? `${pendingPoints} points on the way`
                  : 'Nothing pending yet'}
              </span>
            </div>

            {activeRequests.length === 0 ? (
              <Card tone="sage" padding="md" className="space-y-3">
                <p className="text-[14px] text-ink-muted">
                  Nothing pending yet. Start a pickup to earn points toward your
                  next reward.
                </p>
                <Button
                  variant="accent"
                  size="md"
                  fullWidth
                  onClick={() => navigate('/request/item')}
                >
                  Request Pickup
                </Button>
              </Card>
            ) : (
              activeRequests.map((req) => {
                const currentIdx = STATUS_FLOW.indexOf(req.status);
                return (
                  <button
                    key={req.id}
                    type="button"
                    onClick={() => navigate(`/requests?open=${req.id}`)}
                    className="w-full rounded-[22px] border border-border/80 bg-surface p-3.5 text-left shadow-card hover:border-forest/40 transition-colors cursor-pointer space-y-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-[14px]">
                        <EditorialImage
                          src={getRequestThumbnail(req)}
                          alt={req.items[0]?.name || 'Pickup item'}
                          aspectClass="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] font-semibold tracking-wider text-forest">
                            {req.id}
                          </span>
                          <span className="text-[13px] font-semibold text-ink">
                            +{req.points.finalTotal} pts · {req.points.state}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[14px] font-medium text-ink truncate">
                          {req.items[0]?.name}
                          {req.items.length > 1
                            ? ` + ${req.items.length - 1} more`
                            : ''}
                        </p>
                        <p className="mt-0.5 text-[12px] text-ink-muted">
                          {req.points.finalTotal} points on the way
                        </p>
                      </div>
                    </div>

                    {/* Mini status stepper */}
                    <div>
                      <div className="grid grid-cols-5 gap-1">
                        {STATUS_FLOW.map((step, idx) => (
                          <div key={step} className="space-y-1">
                            <div
                              className={cn(
                                'h-1.5 w-full rounded-full transition-colors',
                                idx <= currentIdx ? 'bg-forest' : 'bg-sage-100'
                              )}
                            />
                            <p
                              className={cn(
                                'text-[9.5px] truncate',
                                idx === currentIdx
                                  ? 'font-semibold text-forest'
                                  : 'text-ink-subtle'
                              )}
                            >
                              {step}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2 text-[11.5px] text-ink-subtle">
                        Credited when your pickup is completed.
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </section>

          {/* 4. Earnings by Category */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[19px] font-medium text-ink">
                Earnings by category
              </h2>
              <span className="text-[12px] text-ink-muted">Lifetime credited</span>
            </div>

            {categoryBars.length === 0 ? (
              <Card tone="white" padding="md">
                <p className="text-[13.5px] text-ink-muted">
                  Complete your first pickup to see earnings broken down by
                  category.
                </p>
              </Card>
            ) : (
              <Card tone="white" padding="md" className="space-y-3.5">
                {categoryBars.map((bar) => {
                  const Icon = CATEGORY_ICONS[bar.categoryId];
                  return (
                    <div key={bar.categoryId} className="space-y-1.5">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="inline-flex items-center gap-2 font-medium text-ink">
                          <Icon className="h-4 w-4 text-forest" strokeWidth={1.75} />
                          {bar.label}
                        </span>
                        <span className="font-semibold text-forest">
                          {bar.points} pts
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-sage-100">
                        <motion.div
                          className="h-full rounded-full bg-forest"
                          initial={shouldReduceMotion ? false : { width: 0 }}
                          animate={{ width: `${bar.percentOfMax}%` }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                      </div>
                    </div>
                  );
                })}
                {bundleBonusesTotal > 0 && (
                  <p className="pt-1 border-t border-border/70 text-[12px] text-ink-muted">
                    Plus +{bundleBonusesTotal} pts from mixed bundle bonuses.
                  </p>
                )}
              </Card>
            )}
          </section>

          {/* 5. Last 6 Months */}
          <section className="space-y-3">
            <h2 className="font-display text-[19px] font-medium text-ink">
              Last 6 months
            </h2>

            <Card tone="white" padding="md">
              {!hasMonthlyData ? (
                <p className="text-[13.5px] text-ink-muted">
                  No completed pickups in the last 6 months yet.
                </p>
              ) : (
                <div className="grid grid-cols-6 gap-2 items-end pt-2">
                  {monthlyBars.map((bar) => (
                    <div
                      key={bar.key}
                      className="flex flex-col items-center gap-1.5"
                    >
                      <span className="text-[11px] font-medium text-forest h-4">
                        {bar.points > 0 ? bar.points : ''}
                      </span>
                      <div className="h-24 w-full flex items-end justify-center rounded-t-[10px] bg-sage-50/70 px-1.5">
                        <motion.div
                          className={cn(
                            'w-full rounded-t-[8px]',
                            bar.points > 0 ? 'bg-forest' : 'bg-sage-100'
                          )}
                          initial={shouldReduceMotion ? false : { height: 0 }}
                          animate={{
                            height:
                              bar.points > 0 ? `${bar.heightPercent}%` : '4px',
                          }}
                          transition={{ duration: 0.45, ease: 'easeOut' }}
                        />
                      </div>
                      <span className="text-[11px] text-ink-muted">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </section>

          {/* 6. Activity Feed */}
          <section className="space-y-3">
            <h2 className="font-display text-[19px] font-medium text-ink">
              Activity
            </h2>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {(['All', 'Earned', 'Spent', 'Pending'] as ActivityFilter[]).map(
                (f) => (
                  <Chip
                    key={f}
                    selected={activityFilter === f}
                    onClick={() => setActivityFilter(f)}
                    className="shrink-0 min-h-[38px] px-3.5 py-1.5 text-[13px]"
                  >
                    {f}
                  </Chip>
                )
              )}
            </div>

            {groupedActivity.length === 0 ? (
              <Card tone="white" padding="md">
                <p className="text-[13.5px] text-ink-muted">
                  No activity under {activityFilter.toLowerCase()} yet.
                </p>
              </Card>
            ) : (
              <div className="space-y-4">
                {groupedActivity.map((section) => (
                  <div key={section.group} className="space-y-2">
                    <p className="text-[11.5px] font-semibold uppercase tracking-wider text-ink-subtle">
                      {section.group}
                    </p>
                    <Card tone="white" padding="none" className="divide-y divide-border/70">
                      {section.rows.map((row) => {
                        const clickable = Boolean(row.requestId);
                        const RowIcon =
                          row.kind === 'earned'
                            ? ArrowDownCircle
                            : row.kind === 'spent'
                            ? Gift
                            : row.kind === 'pending'
                            ? Clock
                            : XCircle;

                        return (
                          <button
                            key={row.id}
                            type="button"
                            disabled={!clickable}
                            onClick={() => clickable && handleOpenRow(row)}
                            className={cn(
                              'w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors',
                              clickable
                                ? 'hover:bg-sage-50/70 cursor-pointer'
                                : 'cursor-default'
                            )}
                          >
                            <span
                              className={cn(
                                'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                                row.kind === 'earned'
                                  ? 'bg-sage-100 text-forest'
                                  : 'bg-bg text-ink-muted'
                              )}
                            >
                              <RowIcon className="h-4 w-4" strokeWidth={1.75} />
                            </span>

                            <div className="min-w-0 flex-1">
                              <p className="text-[14px] font-medium text-ink truncate">
                                {row.title}
                              </p>
                              <p className="mt-0.5 text-[12px] text-ink-muted">
                                {row.subtitle} · {formatFeedDate(row.dateISO)}
                              </p>
                            </div>

                            <div className="shrink-0 text-right">
                              {row.kind === 'earned' && (
                                <span className="text-[14px] font-semibold text-forest">
                                  +{row.amount}
                                </span>
                              )}
                              {row.kind === 'spent' && (
                                <span className="text-[14px] font-semibold text-ink">
                                  {row.amount}
                                </span>
                              )}
                              {row.kind === 'pending' && (
                                <div className="flex flex-col items-end">
                                  <span className="text-[13.5px] font-medium text-ink-muted">
                                    +{row.amount}
                                  </span>
                                  <span className="rounded-full bg-bg px-2 py-0.5 text-[10px] font-medium text-ink-subtle border border-border">
                                    pending
                                  </span>
                                </div>
                              )}
                              {row.kind === 'cancelled' && (
                                <span className="text-[12px] text-ink-subtle">
                                  0 pts
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </Card>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* 7. Real Impact Summary + How points work link */}
          <Card tone="sage" padding="md" className="space-y-3">
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink-muted">Items circulated</span>
              <span className="font-semibold text-ink">{itemsCirculated}</span>
            </div>
            <div className="flex items-center justify-between text-[13px]">
              <span className="text-ink-muted">Requests completed</span>
              <span className="font-semibold text-ink">
                {completedRequests.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="inline-flex items-center gap-1.5 pt-1 text-[13px] font-semibold text-forest underline underline-offset-4 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              How points work
            </button>
          </Card>
        </motion.div>
      )}

      {/* TAB 2: REWARDS CATALOG */}
      {tab === 'Rewards' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="px-5 py-5 space-y-4"
        >
          <Card tone="sage" padding="md" className="flex items-center justify-between">
            <div>
              <p className="text-[12px] font-medium text-forest">
                Available to redeem
              </p>
              <p className="font-display text-[26px] font-medium text-ink leading-tight">
                <CountUpNumber value={balance} /> points
              </p>
            </div>
            <span className="rounded-full bg-surface border border-sage-200 px-3 py-1 text-[12px] font-medium text-forest">
              {levelInfo.name}
            </span>
          </Card>

          <div className="space-y-3.5">
            {rewards.map((reward) => {
              const canAfford = balance >= reward.cost;
              const shortage = Math.max(0, reward.cost - balance);
              return (
                <Card
                  key={reward.id}
                  tone="white"
                  padding="none"
                  className="overflow-hidden"
                >
                  <EditorialImage
                    src={reward.image}
                    alt={reward.alt}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-[18px] font-medium text-ink leading-snug">
                          {reward.name}
                        </h3>
                        <p className="mt-1 text-[13px] text-ink-muted leading-snug">
                          {reward.description}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-full bg-sage-100 px-3 py-1 text-[13px] font-semibold text-forest">
                        {reward.cost} pts
                      </span>
                    </div>

                    <Button
                      variant={canAfford ? 'accent' : 'secondary'}
                      fullWidth
                      disabled={!canAfford}
                      onClick={() => setConfirmReward(reward)}
                    >
                      {canAfford
                        ? 'Redeem'
                        : `${shortage} more points`}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* TAB 3: REDEMPTIONS */}
      {tab === 'Redemptions' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="px-5 py-5 space-y-3.5"
        >
          <div>
            <h2 className="font-display text-[20px] font-medium text-ink">
              My redemptions
            </h2>
            <p className="text-[13px] text-ink-muted">
              Show your code at the campus canteen or academic desk.
            </p>
          </div>

          {myRedemptions.length === 0 ? (
            <Card tone="sage" padding="lg" className="text-center space-y-3">
              <p className="font-display text-[19px] font-medium text-ink">
                No rewards redeemed yet
              </p>
              <p className="text-[13.5px] text-ink-muted">
                Exchange your Cycle Points for campus vouchers or a tree planted
                in your name.
              </p>
              <Button
                variant="accent"
                fullWidth
                onClick={() => setTab('Rewards')}
              >
                Browse rewards
              </Button>
            </Card>
          ) : (
            myRedemptions.map((rec) => (
              <Card key={rec.id} tone="white" padding="md" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-100 text-forest">
                      <Ticket className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                    <div>
                      <h3 className="text-[15px] font-semibold text-ink">
                        {rec.rewardName}
                      </h3>
                      <p className="text-[12px] text-ink-muted">
                        Redeemed {formatFeedDate(rec.redeemedAt)} · {rec.cost} pts
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-[14px] bg-sage-50 border border-sage-200 px-3.5 py-2.5">
                  <span className="text-[12px] text-ink-muted">Voucher code</span>
                  <span className="font-mono text-[14px] font-semibold tracking-wider text-forest">
                    {rec.code}
                  </span>
                </div>
              </Card>
            ))
          )}
        </motion.div>
      )}

      {/* Breakdown Sheet for Earned/Pending Ledger Row */}
      <Sheet
        open={Boolean(breakdownRequest)}
        onClose={() => setBreakdownRequest(null)}
        title={breakdownRequest ? `Points breakdown · ${breakdownRequest.id}` : undefined}
        subtitle={
          breakdownRequest
            ? `${formatShortDate(breakdownRequest.pickupDate)} · ${breakdownRequest.points.state}`
            : undefined
        }
      >
        {breakdownRequest && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={breakdownRequest.status} />
              <span className="font-display text-[22px] font-medium text-forest">
                +{breakdownRequest.points.finalTotal} pts
              </span>
            </div>

            <Card tone="white" padding="md" className="divide-y divide-border/70">
              {breakdownRequest.items.map((item) => {
                const meta = CATEGORY_MAP[item.category];
                const perUnit = Math.round(item.estimatedPoints / Math.max(1, item.quantity));
                const adjusted = item.finalPoints !== item.estimatedPoints;
                return (
                  <div key={item.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[14px] font-medium text-ink">
                          {item.name}
                        </p>
                        <p className="text-[12px] text-ink-muted">
                          {meta.shortLabel} · {item.quantity} × {perUnit} pts (
                          {item.condition})
                        </p>
                      </div>
                      <span className="shrink-0 text-[13.5px] font-semibold text-forest">
                        +{item.finalPoints} pts
                      </span>
                    </div>
                    {adjusted && (
                      <p className="rounded-[10px] bg-sage-50 border border-sage-200 px-2.5 py-1.5 text-[12px] text-ink-muted">
                        Adjusted from {item.estimatedPoints} to {item.finalPoints}{' '}
                        after inspection
                      </p>
                    )}
                  </div>
                );
              })}

              {breakdownRequest.points.bundleBonus > 0 && (
                <div className="pt-3 flex items-center justify-between text-[13px]">
                  <span className="text-ink-muted">Mixed bundle bonus</span>
                  <span className="font-semibold text-forest">
                    +{breakdownRequest.points.bundleBonus} pts
                  </span>
                </div>
              )}
            </Card>

            <Button
              variant="secondary"
              fullWidth
              onClick={() => {
                const id = breakdownRequest.id;
                setBreakdownRequest(null);
                navigate(`/requests?open=${id}`);
              }}
            >
              Open full request details
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        )}
      </Sheet>

      {/* Reward Confirmation / Success Sheet */}
      <Sheet
        open={Boolean(confirmReward)}
        onClose={closeRedeemSheet}
        title={redeemedRecord ? 'Reward unlocked' : 'Confirm redemption'}
        subtitle={
          redeemedRecord
            ? redeemedRecord.rewardName
            : confirmReward
            ? `${confirmReward.cost} Cycle Points`
            : undefined
        }
      >
        {redeemedRecord ? (
          <div className="space-y-5 text-center py-2">
            <AnimatedCheckmark />
            <div>
              <p className="text-[14px] text-ink-muted">
                Show this code at the campus counter:
              </p>
              <div className="mt-2.5 inline-block rounded-[16px] bg-sage-100 border border-sage-200 px-5 py-3">
                <span className="font-mono text-[20px] font-semibold tracking-wider text-forest">
                  {redeemedRecord.code}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Button
                variant="accent"
                fullWidth
                onClick={() => {
                  closeRedeemSheet();
                  setTab('Redemptions');
                }}
              >
                View in Redemptions
              </Button>
              <Button variant="ghost" fullWidth onClick={closeRedeemSheet}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          confirmReward && (
            <div className="space-y-4">
              <Card tone="sage" padding="md" className="space-y-1">
                <p className="text-[15px] font-semibold text-ink">
                  {confirmReward.name}
                </p>
                <p className="text-[13px] text-ink-muted">
                  {confirmReward.description}
                </p>
                <p className="pt-1 text-[13px] font-medium text-forest">
                  Balance after redemption: {balance - confirmReward.cost} pts
                </p>
              </Card>

              <div className="space-y-2.5">
                <Button
                  variant="accent"
                  size="lg"
                  fullWidth
                  loading={isRedeeming}
                  disabled={isRedeeming || balance < confirmReward.cost}
                  onClick={handleConfirmRedeem}
                >
                  {isRedeeming
                    ? 'Confirming...'
                    : `Redeem for ${confirmReward.cost} points`}
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  disabled={isRedeeming}
                  onClick={closeRedeemSheet}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )
        )}
      </Sheet>

      <PointsInfoSheet open={infoOpen} onClose={() => setInfoOpen(false)} />
    </MobileShell>
  );
};
