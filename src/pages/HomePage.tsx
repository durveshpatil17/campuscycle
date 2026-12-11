import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Coins,
  MapPin,
  PackagePlus,
} from 'lucide-react';
import { CATEGORIES, CategoryId } from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import { formatShortDate, getTimeSlotLabel, isActiveStatus } from '../lib/utils';
import { getStudentBalance } from '../lib/pointsSelectors';
import { getLevelInfo } from '../lib/rewards';
import { MobileShell } from '../components/layout/MobileShell';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EditorialImage } from '../components/ui/EditorialImage';
import { CountUpNumber } from '../components/ui/CountUpNumber';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const student = useCampusStore((s) => s.student);
  const requests = useCampusStore((s) => s.requests);
  const ledger = useCampusStore((s) => s.ledger);
  const rewards = useCampusStore((s) => s.rewards);
  const hasUnreadPointsDot = useCampusStore((s) => s.hasUnreadPointsDot);
  const setDraftCategory = useCampusStore((s) => s.setDraftCategory);

  if (!student) return null;

  const firstName = student.fullName.split(' ')[0];
  const activeRequest = requests.find(
    (r) => r.studentPrn === student.prn && isActiveStatus(r.status)
  );

  const balance = getStudentBalance(ledger, student.prn);
  const levelInfo = getLevelInfo(balance);

  // Compute progress toward next affordable or next unreached reward
  const nextReward =
    rewards.find((r) => r.cost > balance) ?? rewards[rewards.length - 1];
  const rewardProgress = nextReward
    ? Math.min(100, Math.round((balance / nextReward.cost) * 100))
    : 100;

  const handleCategoryClick = (categoryId: CategoryId) => {
    setDraftCategory(categoryId);
    navigate(`/request/item?category=${categoryId}`);
  };

  return (
    <MobileShell>
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-2 px-5 pt-4 pb-3 border-b border-border/60 bg-bg">
        <Logo compact />
        <div className="flex items-center gap-2">
          <Link
            to="/rewards"
            aria-label={`Cycle Points balance: ${balance} points`}
            className="relative inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-sage-100 border border-sage-200 px-3 py-1 text-[13px] font-semibold text-forest hover:bg-sage-200/70 transition-colors"
          >
            <Coins className="h-3.5 w-3.5 text-forest" strokeWidth={1.75} />
            <CountUpNumber value={balance} />
            <span className="text-[11px] font-medium text-forest/80">pts</span>
            {hasUnreadPointsDot && (
              <span
                aria-label="New points credited"
                className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-bg"
              />
            )}
          </Link>
        </div>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="px-5 pt-5 pb-6 space-y-6"
      >
        {/* Greeting */}
        <div>
          <p className="text-[13px] font-medium text-ink-muted">
            Hello, {firstName} · {student.institute} ·{' '}
            {student.residence.replace(' Hostel', '')}
          </p>
          <h1 className="mt-1 font-display text-[28px] font-medium leading-[1.15] text-ink">
            What are you looking to give away?
          </h1>
        </div>

        {/* Active Request Summary Card if present */}
        {activeRequest && (
          <Link to="/requests" className="block">
            <Card
              tone="sage"
              padding="md"
              className="transition-colors hover:bg-sage-100/80"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-forest">
                  Active request · {activeRequest.id}
                </span>
                <StatusBadge status={activeRequest.status} />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="text-[14.5px] font-medium text-ink truncate">
                  {activeRequest.items[0]?.name}
                  {activeRequest.items.length > 1
                    ? ` + ${activeRequest.items.length - 1} more`
                    : ''}
                </p>
                <span className="shrink-0 text-[12.5px] font-semibold text-forest">
                  +{activeRequest.points.finalTotal} pts
                </span>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-ink-muted">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {formatShortDate(activeRequest.pickupDate)},{' '}
                  {getTimeSlotLabel(activeRequest.timeSlot).split(' ')[0]}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {activeRequest.pickupSpot}
                </span>
              </div>
            </Card>
          </Link>
        )}

        {/* Prominent Request Pickup Button */}
        <Button
          variant="accent"
          size="lg"
          fullWidth
          onClick={() => navigate('/request/item')}
        >
          <PackagePlus className="h-[18px] w-[18px]" strokeWidth={1.75} />
          Request Pickup
        </Button>

        {/* Five photo category cards */}
        <div>
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="font-display text-[19px] font-medium text-ink">
              Choose a category
            </h2>
            <span className="text-[12px] text-ink-subtle">Tap to start</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {CATEGORIES.map((cat, index) => {
              const isFullRow = index === CATEGORIES.length - 1;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, delay: index * 0.04 }}
                  onClick={() => handleCategoryClick(cat.id)}
                  className={
                    isFullRow
                      ? 'col-span-2 group flex items-center gap-3.5 overflow-hidden rounded-[22px] border border-border/80 bg-surface p-2.5 text-left shadow-card hover:border-forest/40 transition-colors cursor-pointer'
                      : 'group flex flex-col overflow-hidden rounded-[22px] border border-border/80 bg-surface text-left shadow-card hover:border-forest/40 transition-colors cursor-pointer'
                  }
                >
                  <div
                    className={
                      isFullRow
                        ? 'w-[104px] shrink-0 overflow-hidden rounded-[16px]'
                        : 'w-full overflow-hidden'
                    }
                  >
                    <EditorialImage
                      src={cat.image}
                      alt={cat.alt}
                      aspectClass="aspect-[4/3]"
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                  <div className={isFullRow ? 'flex-1 pr-2' : 'p-3'}>
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="font-display text-[15.5px] font-medium text-ink leading-snug">
                        {cat.label}
                      </h3>
                      {isFullRow && (
                        <ArrowRight
                          className="h-4 w-4 text-forest shrink-0"
                          strokeWidth={1.75}
                        />
                      )}
                    </div>
                    <p className="mt-1 text-[12px] leading-snug text-ink-muted line-clamp-2">
                      {cat.description}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Wide "Your Cycle Points" Card */}
        <Card tone="white" padding="lg" className="space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-wider text-forest">
                Your Cycle Points
              </p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-[30px] font-medium text-ink leading-none">
                  <CountUpNumber value={balance} />
                </span>
                <span className="text-[13px] font-medium text-ink-muted">
                  points · {levelInfo.name}
                </span>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sage-100 text-forest">
              <Coins className="h-5 w-5" strokeWidth={1.75} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[12px] text-ink-muted mb-1.5">
              <span>
                {nextReward && balance < nextReward.cost
                  ? `${nextReward.cost - balance} pts to ${nextReward.name}`
                  : nextReward
                  ? `Ready for ${nextReward.name}`
                  : 'All campus rewards unlocked'}
              </span>
              <span className="font-medium text-forest">{rewardProgress}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-sage-100">
              <motion.div
                className="h-full rounded-full bg-forest"
                initial={{ width: 0 }}
                animate={{ width: `${rewardProgress}%` }}
                transition={{ duration: 0.45, ease: 'easeOut' }}
              />
            </div>
          </div>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigate('/rewards')}
          >
            View rewards &amp; tracker
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </Card>
      </motion.div>
    </MobileShell>
  );
};
