import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Calendar,
  Check,
  Clock,
  Coins,
  MapPin,
  PackagePlus,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { CATEGORY_MAP, PickupRequest } from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import {
  STATUS_FLOW,
  cn,
  formatShortDate,
  getRequestThumbnail,
  getTimeSlotLabel,
  getTotalItemCount,
  isActiveStatus,
} from '../lib/utils';
import { MobileShell } from '../components/layout/MobileShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Sheet } from '../components/ui/Sheet';
import { StatusBadge } from '../components/ui/StatusBadge';
import { EditorialImage } from '../components/ui/EditorialImage';

type TabKey = 'Active' | 'Completed' | 'Cancelled';

export const RequestsPage: React.FC = () => {
  const navigate = useNavigate();
  const { id: routeRequestId } = useParams<{ id?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const student = useCampusStore((s) => s.student);
  const requests = useCampusStore((s) => s.requests);
  const cancelRequest = useCampusStore((s) => s.cancelRequest);

  const [tab, setTab] = useState<TabKey>('Active');
  const [selectedId, setSelectedId] = useState<string | null>(routeRequestId ?? null);
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);

  const openParam = searchParams.get('open');
  const targetOpenId = routeRequestId || openParam;

  useEffect(() => {
    if (targetOpenId) {
      const target = requests.find((r) => r.id === targetOpenId);
      if (target) {
        if (target.status === 'Completed') setTab('Completed');
        else if (target.status === 'Cancelled') setTab('Cancelled');
        else setTab('Active');
      }
      setSelectedId(targetOpenId);
      if (openParam) {
        setSearchParams({}, { replace: true });
      }
    }
  }, [targetOpenId, openParam, requests, setSearchParams]);

  if (!student) return null;

  const myRequests = requests.filter((r) => r.studentPrn === student.prn);
  const counts: Record<TabKey, number> = {
    Active: myRequests.filter((r) => isActiveStatus(r.status)).length,
    Completed: myRequests.filter((r) => r.status === 'Completed').length,
    Cancelled: myRequests.filter((r) => r.status === 'Cancelled').length,
  };

  const filtered = myRequests.filter((r) => {
    if (tab === 'Active') return isActiveStatus(r.status);
    if (tab === 'Completed') return r.status === 'Completed';
    return r.status === 'Cancelled';
  });

  const selectedRequest: PickupRequest | null =
    requests.find((r) => r.id === selectedId) ?? null;

  const handleConfirmCancel = () => {
    if (!selectedRequest) return;
    cancelRequest(selectedRequest.id);
    setConfirmCancelOpen(false);
    setTab('Cancelled');
  };

  return (
    <MobileShell>
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border/60 bg-bg">
        <div>
          <h1 className="font-display text-[26px] font-medium text-ink leading-tight">
            My Requests
          </h1>
          <p className="text-[12.5px] text-ink-muted">
            Track scheduled pickups &amp; Cycle Points
          </p>
        </div>
        <Button
          variant="secondary"
          size="md"
          onClick={() => navigate('/request/item')}
          className="px-3.5"
        >
          <PackagePlus className="h-4 w-4" strokeWidth={1.75} />
          New
        </Button>
      </header>

      {/* Tabs */}
      <div className="px-5 pt-4">
        <div className="grid grid-cols-3 gap-1 rounded-full bg-sage-100/80 p-1 border border-sage-200/70">
          {(['Active', 'Completed', 'Cancelled'] as TabKey[]).map((key) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  'min-h-[40px] rounded-full px-2 text-[13px] font-medium transition-all cursor-pointer',
                  active
                    ? 'bg-surface text-forest shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                {key} ({counts[key]})
              </button>
            );
          })}
        </div>
      </div>

      {/* Request Cards */}
      <div className="flex-1 px-5 py-4 space-y-3">
        {filtered.length === 0 ? (
          <Card tone="sage" padding="lg" className="mt-4 text-center">
            <p className="font-display text-[19px] font-medium text-ink">
              No {tab.toLowerCase()} requests yet
            </p>
            <p className="mt-1.5 text-[13.5px] text-ink-muted">
              {tab === 'Active'
                ? 'Schedule a doorstep or campus gate pickup whenever you have items ready.'
                : `Requests marked ${tab.toLowerCase()} will appear here.`}
            </p>
            {tab === 'Active' && (
              <div className="mt-5">
                <Button
                  variant="accent"
                  fullWidth
                  onClick={() => navigate('/request/item')}
                >
                  Request a Pickup
                </Button>
              </div>
            )}
          </Card>
        ) : (
          filtered.map((req, index) => (
            <motion.button
              key={req.id}
              type="button"
              whileTap={{ scale: 0.985 }}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: index * 0.04 }}
              onClick={() => setSelectedId(req.id)}
              className="w-full flex items-center gap-3.5 rounded-[22px] border border-border/80 bg-surface p-3 text-left shadow-card hover:border-forest/40 transition-colors cursor-pointer"
            >
              <div className="h-[74px] w-[74px] shrink-0 overflow-hidden rounded-[16px]">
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
                  <StatusBadge status={req.status} />
                </div>

                <p className="mt-1 text-[14.5px] font-medium text-ink truncate">
                  {req.items[0]?.name}
                  {req.items.length > 1
                    ? ` + ${req.items.length - 1} more`
                    : ''}
                </p>

                <div className="mt-1 flex items-center justify-between gap-2 text-[12px] text-ink-muted">
                  <span>
                    {formatShortDate(req.pickupDate)} · {getTotalItemCount(req)} pcs
                  </span>
                  {req.status === 'Cancelled' ? (
                    <span className="text-ink-subtle">0 pts</span>
                  ) : (
                    <span className="font-semibold text-forest">
                      +{req.points.finalTotal} pts · {req.points.state}
                    </span>
                  )}
                </div>
              </div>
            </motion.button>
          ))
        )}
      </div>

      {/* Request Detail Sheet */}
      <Sheet
        open={Boolean(selectedRequest)}
        onClose={() => {
          setSelectedId(null);
          if (routeRequestId) navigate('/requests', { replace: true });
        }}
        title={selectedRequest ? `Request ${selectedRequest.id}` : undefined}
        subtitle={
          selectedRequest
            ? `${selectedRequest.pickupSpot} · ${formatShortDate(selectedRequest.pickupDate)}`
            : undefined
        }
      >
        {selectedRequest && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge status={selectedRequest.status} />
              <span className="text-[12px] text-ink-subtle">
                {getTotalItemCount(selectedRequest)} item(s)
              </span>
            </div>

            {/* Points Summary Pill Card */}
            {selectedRequest.status !== 'Cancelled' && (
              <Card tone="sage" padding="md" className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-white">
                    <Coins className="h-4 w-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-forest">
                      Cycle Points · {selectedRequest.points.state}
                    </p>
                    <p className="text-[12px] text-ink-muted">
                      {selectedRequest.points.credited
                        ? 'Added to your balance'
                        : 'Credited once pickup completes'}
                    </p>
                  </div>
                </div>
                <span className="font-display text-[22px] font-medium text-forest">
                  +{selectedRequest.points.finalTotal}
                </span>
              </Card>
            )}

            {/* Vertical Timeline */}
            {selectedRequest.status === 'Cancelled' ? (
              <Card tone="cream" padding="md" className="border-danger/30 bg-[#F7ECEA]">
                <div className="flex items-center gap-2.5 text-danger">
                  <XCircle className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                  <div>
                    <p className="text-[14px] font-semibold">Pickup Cancelled</p>
                    <p className="text-[12.5px] text-danger/80">
                      This request was cancelled before collection and earns no points.
                    </p>
                  </div>
                </div>
              </Card>
            ) : (
              <Card tone="white" padding="md">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-forest mb-3">
                  Progress Timeline
                </p>
                <ol className="space-y-3">
                  {STATUS_FLOW.map((step, idx) => {
                    const currentIdx = STATUS_FLOW.indexOf(selectedRequest.status);
                    const done = idx <= currentIdx;
                    const isCurrent = idx === currentIdx;
                    return (
                      <li key={step} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <span
                            className={cn(
                              'flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-semibold transition-colors',
                              done
                                ? 'bg-forest border-forest text-white'
                                : 'bg-bg border-border text-ink-subtle'
                            )}
                          >
                            {done ? (
                              <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                            ) : (
                              idx + 1
                            )}
                          </span>
                          {idx < STATUS_FLOW.length - 1 && (
                            <span
                              className={cn(
                                'mt-1 h-4 w-0.5 rounded-full',
                                idx < currentIdx ? 'bg-forest' : 'bg-border'
                              )}
                            />
                          )}
                        </div>
                        <div className="pt-0.5">
                          <p
                            className={cn(
                              'text-[13.5px] leading-none',
                              isCurrent
                                ? 'font-semibold text-forest'
                                : done
                                ? 'font-medium text-ink'
                                : 'text-ink-subtle'
                            )}
                          >
                            {step}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </Card>
            )}

            {/* Collector Info if Assigned */}
            {selectedRequest.collectorName && (
              <Card tone="sage" padding="md" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-forest text-white">
                  <UserCheck className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-[12px] font-medium text-forest">
                    Assigned Collector
                  </p>
                  <p className="text-[14.5px] font-semibold text-ink">
                    {selectedRequest.collectorName}
                  </p>
                </div>
              </Card>
            )}

            {/* Pickup Details */}
            <Card tone="white" padding="md" className="space-y-2">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-forest">
                Pickup Info
              </p>
              <p className="flex items-center gap-2 text-[13.5px] text-ink">
                <MapPin className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
                {selectedRequest.pickupSpot}
              </p>
              <p className="flex items-center gap-2 text-[13.5px] text-ink">
                <Calendar className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
                {formatShortDate(selectedRequest.pickupDate)}
              </p>
              <p className="flex items-center gap-2 text-[13.5px] text-ink">
                <Clock className="h-4 w-4 text-forest shrink-0" strokeWidth={1.75} />
                {getTimeSlotLabel(selectedRequest.timeSlot)}
              </p>
              {selectedRequest.instructions && (
                <p className="pt-1 text-[12.5px] text-ink-muted border-t border-border/60">
                  Note: {selectedRequest.instructions}
                </p>
              )}
            </Card>

            {/* Items */}
            <Card tone="white" padding="md" className="space-y-3">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-forest">
                Items ({selectedRequest.items.length})
              </p>
              <div className="divide-y divide-border/70">
                {selectedRequest.items.map((item) => {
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
                        <p className="text-[12px] text-ink-muted">
                          {meta.shortLabel} · Qty {item.quantity} · {item.condition}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[13px] font-semibold text-forest">
                          {selectedRequest.status === 'Cancelled'
                            ? '0 pts'
                            : `+${item.finalPoints} pts`}
                        </span>
                        {item.finalPoints !== item.estimatedPoints &&
                          selectedRequest.status !== 'Cancelled' && (
                            <p className="text-[10.5px] text-ink-subtle">
                              was {item.estimatedPoints}
                            </p>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {selectedRequest.points.bundleBonus > 0 &&
                selectedRequest.status !== 'Cancelled' && (
                  <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-[12.5px]">
                    <span className="text-ink-muted">Mixed bundle bonus</span>
                    <span className="font-semibold text-forest">
                      +{selectedRequest.points.bundleBonus} pts
                    </span>
                  </div>
                )}
            </Card>

            {/* Cancel button (Pending only) */}
            {selectedRequest.status === 'Pending' && (
              <Button
                variant="danger"
                fullWidth
                onClick={() => setConfirmCancelOpen(true)}
              >
                Cancel Request
              </Button>
            )}
          </div>
        )}
      </Sheet>

      {/* Cancel Confirmation Sheet */}
      <Sheet
        open={confirmCancelOpen}
        onClose={() => setConfirmCancelOpen(false)}
        title="Cancel pickup request?"
        subtitle={
          selectedRequest
            ? `${selectedRequest.id} · ${formatShortDate(selectedRequest.pickupDate)}`
            : undefined
        }
      >
        <p className="text-[14px] leading-relaxed text-ink-muted">
          This frees your reserved time slot for other students. You can submit
          a new request anytime.
        </p>
        <div className="mt-5 space-y-2.5">
          <Button variant="danger" fullWidth onClick={handleConfirmCancel}>
            Yes, Cancel Pickup
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => setConfirmCancelOpen(false)}
          >
            Keep Request
          </Button>
        </div>
      </Sheet>
    </MobileShell>
  );
};
