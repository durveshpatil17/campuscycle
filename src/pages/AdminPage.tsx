import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Lock,
  LogOut,
  MapPin,
  Search,
  UserCheck,
} from 'lucide-react';
import {
  ADMIN_DEMO_CREDENTIALS,
  CATEGORY_MAP,
  COLLECTORS,
  PICKUP_SPOTS,
  PickupRequest,
  PickupSpot,
  RequestStatus,
  TIME_SLOTS,
  TimeSlotId,
} from '../data/seed';
import { useCampusStore } from '../store/useCampusStore';
import {
  STATUS_FLOW,
  cn,
  formatShortDate,
  getDateChips,
  getNextStatus,
  getTimeSlotLabel,
  getTotalItemCount,
} from '../lib/utils';
import { getTotalIssuedPoints } from '../lib/pointsSelectors';
import { MobileShell } from '../components/layout/MobileShell';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Card } from '../components/ui/Card';
import { Sheet } from '../components/ui/Sheet';
import { StatusBadge } from '../components/ui/StatusBadge';

type AdminFilter = 'All' | RequestStatus;

const FILTERS: AdminFilter[] = [
  'All',
  'Pending',
  'Confirmed',
  'Assigned',
  'Picked Up',
  'Completed',
  'Cancelled',
];

export const AdminPage: React.FC = () => {
  const adminAuthenticated = useCampusStore((s) => s.adminAuthenticated);
  const requests = useCampusStore((s) => s.requests);
  const ledger = useCampusStore((s) => s.ledger);
  const adminLogin = useCampusStore((s) => s.adminLogin);
  const adminLogout = useCampusStore((s) => s.adminLogout);
  const adminUpdateItemPoints = useCampusStore((s) => s.adminUpdateItemPoints);
  const adminUpdateStatus = useCampusStore((s) => s.adminUpdateStatus);
  const adminAssignCollector = useCampusStore((s) => s.adminAssignCollector);
  const adminReschedule = useCampusStore((s) => s.adminReschedule);

  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loginError, setLoginError] = useState('');

  const [filter, setFilter] = useState<AdminFilter>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [editSpot, setEditSpot] = useState<PickupSpot>('Cherry Blossom Hostel');
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState<TimeSlotId>('10-12');

  const dates = getDateChips(7);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = adminLogin(email, passcode);
    if (!ok) {
      setLoginError('Credentials do not match the demo team account.');
      return;
    }
    setLoginError('');
  };

  const fillDemoCredentials = () => {
    setEmail(ADMIN_DEMO_CREDENTIALS.email);
    setPasscode(ADMIN_DEMO_CREDENTIALS.passcode);
    setLoginError('');
  };

  const openDetail = (req: PickupRequest) => {
    setSelectedId(req.id);
    setRescheduleOpen(false);
    setEditSpot(req.pickupSpot);
    setEditDate(req.pickupDate);
    setEditSlot(req.timeSlot);
  };

  if (!adminAuthenticated) {
    return (
      <MobileShell showBottomNav={false}>
        <header className="flex items-center justify-between px-5 py-3.5 border-b border-border/60 bg-bg">
          <Link
            to="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-ink hover:bg-sage-100"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            Student App
          </Link>
          <Logo compact />
        </header>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="flex-1 px-5 py-7 flex flex-col justify-center"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sage-100 text-forest">
            <Lock className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <h1 className="mt-4 font-display text-[27px] font-medium text-ink leading-tight">
            Campus Team Portal
          </h1>
          <p className="mt-1.5 text-[14px] text-ink-muted">
            Sign in to confirm slots, assign collectors, adjust Cycle Points, and
            complete pickups.
          </p>

          <Card tone="sage" padding="md" className="mt-5 space-y-2">
            <p className="text-[12px] font-semibold uppercase tracking-wider text-forest">
              Demo Credentials
            </p>
            <p className="text-[13px] text-ink">
              Email: <code className="font-semibold">{ADMIN_DEMO_CREDENTIALS.email}</code>
            </p>
            <p className="text-[13px] text-ink">
              Passcode: <code className="font-semibold">{ADMIN_DEMO_CREDENTIALS.passcode}</code>
            </p>
            <Button
              variant="secondary"
              size="md"
              onClick={fillDemoCredentials}
              className="mt-1"
            >
              Fill demo credentials
            </Button>
          </Card>

          <form onSubmit={handleLogin} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-[13px] font-medium text-ink mb-1.5"
              >
                Team Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ADMIN_DEMO_CREDENTIALS.email}
                className="w-full min-h-[48px] rounded-[16px] border border-border bg-surface px-4 text-[16px] text-ink"
              />
            </div>

            <div>
              <label
                htmlFor="admin-pass"
                className="block text-[13px] font-medium text-ink mb-1.5"
              >
                Passcode
              </label>
              <input
                id="admin-pass"
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter demo passcode"
                className="w-full min-h-[48px] rounded-[16px] border border-border bg-surface px-4 text-[16px] text-ink"
              />
            </div>

            {loginError && (
              <p className="text-[13px] text-danger">{loginError}</p>
            )}

            <Button type="submit" variant="accent" size="lg" fullWidth>
              Sign in to Team Portal
            </Button>
          </form>
        </motion.div>
      </MobileShell>
    );
  }

  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status === 'Pending').length;
  const confirmedCount = requests.filter((r) => r.status === 'Confirmed').length;
  const completedCount = requests.filter((r) => r.status === 'Completed').length;
  const pointsIssued = getTotalIssuedPoints(ledger);

  const filteredRequests = requests.filter((r) => {
    const matchesStatus = filter === 'All' || r.status === filter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.id.toLowerCase().includes(q) ||
      r.studentName.toLowerCase().includes(q) ||
      r.pickupSpot.toLowerCase().includes(q) ||
      r.institute.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const selectedRequest: PickupRequest | null =
    requests.find((r) => r.id === selectedId) ?? null;
  const nextStatus = selectedRequest ? getNextStatus(selectedRequest.status) : null;
  const pointsLocked = selectedRequest
    ? selectedRequest.points.credited || selectedRequest.status === 'Cancelled'
    : true;

  const handleSaveReschedule = () => {
    if (!selectedRequest) return;
    adminReschedule(selectedRequest.id, {
      pickupSpot: editSpot,
      pickupDate: editDate,
      timeSlot: editSlot,
    });
    setRescheduleOpen(false);
  };

  return (
    <MobileShell showBottomNav={false}>
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-bg/95 backdrop-blur-md px-5 py-3.5 border-b border-border/60">
        <div>
          <Logo compact />
          <p className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-forest">
            Campus Team Portal
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/rewards"
            className="inline-flex min-h-[38px] items-center rounded-full bg-sage-100 px-3 text-[12.5px] font-medium text-forest hover:bg-sage-200/70"
          >
            Student View
          </Link>
          <button
            type="button"
            onClick={adminLogout}
            aria-label="Log out of admin"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-sage-100 hover:text-ink cursor-pointer"
          >
            <LogOut className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </header>

      <div className="flex-1 px-5 py-4 space-y-5">
        {/* Count Tiles + Points Issued */}
        <div className="grid grid-cols-2 gap-2.5">
          <Card tone="white" padding="sm">
            <p className="text-[11.5px] font-medium text-ink-muted">Total Requests</p>
            <p className="mt-0.5 font-display text-[24px] font-medium text-ink">
              {totalCount}
            </p>
          </Card>
          <Card tone="cream" padding="sm" className="bg-[#FDF3E3]/60 border-[#F3DFB9]">
            <p className="text-[11.5px] font-medium text-[#8F5312]">Pending</p>
            <p className="mt-0.5 font-display text-[24px] font-medium text-[#8F5312]">
              {pendingCount}
            </p>
          </Card>
          <Card tone="sage" padding="sm">
            <p className="text-[11.5px] font-medium text-forest">Confirmed</p>
            <p className="mt-0.5 font-display text-[24px] font-medium text-forest">
              {confirmedCount}
            </p>
          </Card>
          <Card tone="white" padding="sm">
            <p className="text-[11.5px] font-medium text-ink-muted">Completed</p>
            <p className="mt-0.5 font-display text-[24px] font-medium text-forest">
              {completedCount}
            </p>
          </Card>
          <Card tone="sage" padding="sm" className="col-span-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Coins className="h-4 w-4 text-forest" strokeWidth={1.75} />
              <span className="text-[12.5px] font-medium text-forest">
                Points issued (credited)
              </span>
            </div>
            <span className="font-display text-[22px] font-medium text-forest">
              {pointsIssued} pts
            </span>
          </Card>
        </div>

        {/* Search + Filter Chips */}
        <div className="space-y-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, student, or spot..."
              className="w-full min-h-[46px] rounded-full border border-border bg-surface pl-10 pr-4 text-[16px] text-ink placeholder:text-ink-subtle"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {FILTERS.map((f) => (
              <Chip
                key={f}
                selected={filter === f}
                onClick={() => setFilter(f)}
                className="shrink-0 min-h-[38px] px-3.5 py-1.5 text-[13px]"
              >
                {f}
              </Chip>
            ))}
          </div>
        </div>

        {/* Request List */}
        <div className="space-y-2.5 pb-6">
          {filteredRequests.length === 0 ? (
            <Card tone="sage" padding="lg" className="text-center">
              <p className="text-[14px] font-medium text-ink">
                No matching pickup requests
              </p>
            </Card>
          ) : (
            filteredRequests.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => openDetail(req)}
                className="w-full rounded-[20px] border border-border/80 bg-surface p-3.5 text-left shadow-card hover:border-forest/40 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12.5px] font-semibold tracking-wider text-forest">
                    {req.id} · {req.institute}
                  </span>
                  <StatusBadge status={req.status} />
                </div>

                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <p className="text-[15px] font-semibold text-ink">
                    {req.studentName}
                  </p>
                  <span className="text-[12.5px] font-semibold text-forest">
                    {req.status === 'Cancelled'
                      ? '0 pts'
                      : `${req.points.finalTotal} pts`}
                  </span>
                </div>
                <p className="mt-0.5 text-[13px] text-ink-muted truncate">
                  {req.items.map((i) => i.name).join(', ')}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {formatShortDate(req.pickupDate)} ({req.timeSlot})
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {req.pickupSpot}
                  </span>
                  {req.collectorName && (
                    <span className="inline-flex items-center gap-1 text-forest font-medium">
                      <UserCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {req.collectorName}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Admin Detail Sheet */}
      <Sheet
        open={Boolean(selectedRequest)}
        onClose={() => setSelectedId(null)}
        title={
          selectedRequest
            ? `${selectedRequest.id} · ${selectedRequest.studentName}`
            : undefined
        }
        subtitle={
          selectedRequest
            ? `${selectedRequest.institute} · PRN ${selectedRequest.studentPrn}`
            : undefined
        }
      >
        {selectedRequest && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <StatusBadge status={selectedRequest.status} />
              <span className="text-[12px] text-ink-muted">
                {getTotalItemCount(selectedRequest)} item(s)
              </span>
            </div>

            {/* Student Contact */}
            <Card tone="white" padding="md" className="space-y-1">
              <p className="text-[11.5px] font-semibold uppercase tracking-wider text-forest">
                Student Contact
              </p>
              <p className="text-[14px] font-medium text-ink">
                {selectedRequest.studentName} ({selectedRequest.institute})
              </p>
              <p className="text-[13px] text-ink-muted">
                {selectedRequest.studentEmail}
              </p>
              <p className="text-[13px] text-ink-muted">
                {selectedRequest.residence} · PRN {selectedRequest.studentPrn}
              </p>
            </Card>

            {/* Pickup Slot + Reschedule */}
            <Card tone="sage" padding="md" className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-forest">
                  Pickup Schedule
                </p>
                {selectedRequest.status !== 'Completed' &&
                  selectedRequest.status !== 'Cancelled' && (
                    <button
                      type="button"
                      onClick={() => setRescheduleOpen((v) => !v)}
                      className="text-[12.5px] font-semibold text-forest underline underline-offset-2 cursor-pointer"
                    >
                      {rescheduleOpen ? 'Cancel edit' : 'Confirm / Reschedule'}
                    </button>
                  )}
              </div>

              {!rescheduleOpen ? (
                <div className="space-y-1 text-[13.5px] text-ink">
                  <p className="flex items-center gap-2 font-medium">
                    <MapPin className="h-4 w-4 text-forest" strokeWidth={1.75} />
                    {selectedRequest.pickupSpot}
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-forest" strokeWidth={1.75} />
                    {formatShortDate(selectedRequest.pickupDate)}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-forest" strokeWidth={1.75} />
                    {getTimeSlotLabel(selectedRequest.timeSlot)}
                  </p>
                  {selectedRequest.instructions && (
                    <p className="pt-1 text-[12.5px] text-ink-muted">
                      Note: {selectedRequest.instructions}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <div>
                    <label className="block text-[12px] font-medium text-ink mb-1">
                      Spot
                    </label>
                    <select
                      value={editSpot}
                      onChange={(e) => setEditSpot(e.target.value as PickupSpot)}
                      className="w-full min-h-[44px] rounded-[14px] border border-border bg-surface px-3 text-[16px]"
                    >
                      {PICKUP_SPOTS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[12px] font-medium text-ink mb-1">
                        Date
                      </label>
                      <select
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full min-h-[44px] rounded-[14px] border border-border bg-surface px-3 text-[16px]"
                      >
                        {!dates.some((d) => d.iso === editDate) && (
                          <option value={editDate}>
                            {formatShortDate(editDate)}
                          </option>
                        )}
                        {dates.map((d) => (
                          <option key={d.iso} value={d.iso}>
                            {d.weekday} {d.dayNum} {d.month}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium text-ink mb-1">
                        Slot
                      </label>
                      <select
                        value={editSlot}
                        onChange={(e) => setEditSlot(e.target.value as TimeSlotId)}
                        className="w-full min-h-[44px] rounded-[14px] border border-border bg-surface px-3 text-[16px]"
                      >
                        {TIME_SLOTS.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    onClick={handleSaveReschedule}
                  >
                    Save &amp; Confirm Slot
                  </Button>
                </div>
              )}
            </Card>

            {/* Items + Editable Final Points */}
            <Card tone="white" padding="md" className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-forest">
                  Items &amp; Points
                </p>
                <span className="text-[11.5px] font-medium text-ink-muted">
                  {pointsLocked ? 'Locked' : 'Editable before completion'}
                </span>
              </div>

              <div className="divide-y divide-border/70">
                {selectedRequest.items.map((item) => {
                  const meta = CATEGORY_MAP[item.category];
                  return (
                    <div
                      key={item.id}
                      className="py-2.5 first:pt-0 last:pb-0 space-y-2"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={item.imageUrl || meta.image}
                          alt={item.name}
                          className="h-12 w-12 shrink-0 rounded-[12px] object-cover bg-sage-100"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium text-ink">
                            {item.name}
                          </p>
                          <p className="text-[12px] text-ink-muted">
                            {meta.shortLabel} · Qty {item.quantity} · {item.condition}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pl-15">
                        <span className="text-[12px] text-ink-muted">
                          Est: {item.estimatedPoints} pts
                        </span>
                        <div className="flex items-center gap-1.5">
                          <label
                            htmlFor={`pts-${item.id}`}
                            className="text-[12px] font-medium text-ink-muted"
                          >
                            Final:
                          </label>
                          <input
                            id={`pts-${item.id}`}
                            type="number"
                            min={0}
                            max={5000}
                            disabled={pointsLocked}
                            value={item.finalPoints}
                            onChange={(e) =>
                              adminUpdateItemPoints(
                                selectedRequest.id,
                                item.id,
                                Number(e.target.value)
                              )
                            }
                            className="w-20 min-h-[38px] rounded-[12px] border border-border bg-bg px-2.5 text-right text-[16px] font-semibold text-forest disabled:opacity-60"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-border/80 pt-2.5 space-y-1 text-[13px]">
                {selectedRequest.points.bundleBonus > 0 && (
                  <div className="flex items-center justify-between text-ink-muted">
                    <span>Mixed bundle bonus</span>
                    <span className="font-medium text-forest">
                      +{selectedRequest.points.bundleBonus} pts
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-ink">
                    Running total ({selectedRequest.points.state})
                  </span>
                  <span className="text-[16px] text-forest">
                    {selectedRequest.points.finalTotal} pts
                  </span>
                </div>
              </div>
            </Card>

            {/* Assign Collector */}
            {selectedRequest.status !== 'Cancelled' &&
              selectedRequest.status !== 'Completed' && (
                <Card tone="white" padding="md" className="space-y-2.5">
                  <p className="text-[11.5px] font-semibold uppercase tracking-wider text-forest">
                    Assign Collector
                  </p>
                  <div className="space-y-2">
                    {COLLECTORS.map((col) => {
                      const assigned = selectedRequest.collectorId === col.id;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() =>
                            adminAssignCollector(selectedRequest.id, col.id)
                          }
                          className={cn(
                            'w-full min-h-[46px] flex items-center justify-between rounded-[14px] border px-3.5 py-2 text-left transition-colors cursor-pointer',
                            assigned
                              ? 'border-forest bg-sage-50 text-forest'
                              : 'border-border bg-bg/50 text-ink hover:border-forest/40'
                          )}
                        >
                          <div>
                            <p className="text-[13.5px] font-semibold">{col.name}</p>
                            <p className="text-[11.5px] text-ink-muted">
                              {col.role}
                            </p>
                          </div>
                          {assigned && (
                            <CheckCircle2
                              className="h-4 w-4 text-forest"
                              strokeWidth={2}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </Card>
              )}

            {/* Advance / Update Status */}
            <div className="space-y-2.5 pt-1">
              {nextStatus && (
                <Button
                  variant="accent"
                  size="lg"
                  fullWidth
                  onClick={() => adminUpdateStatus(selectedRequest.id, nextStatus)}
                >
                  Advance status to {nextStatus}
                </Button>
              )}

              <div>
                <p className="text-[12px] font-medium text-ink-muted mb-2">
                  Set status directly
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[...STATUS_FLOW, 'Cancelled' as RequestStatus].map((st) => (
                    <Chip
                      key={st}
                      selected={selectedRequest.status === st}
                      disabled={selectedRequest.points.credited && st !== 'Completed'}
                      onClick={() => adminUpdateStatus(selectedRequest.id, st)}
                      className="min-h-[38px] px-3 py-1.5 text-[12.5px]"
                    >
                      {st}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Sheet>
    </MobileShell>
  );
};
