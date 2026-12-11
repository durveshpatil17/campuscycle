import {
  CATEGORIES,
  CategoryId,
  LedgerEntry,
  PickupRequest,
  RedemptionRecord,
} from '../data/seed';
import { isActiveStatus } from './utils';

export type LedgerDateGroup = 'Today' | 'This week' | 'Earlier';

export interface ActivityFeedRow {
  id: string;
  kind: 'earned' | 'spent' | 'pending' | 'cancelled';
  title: string;
  subtitle: string;
  dateISO: string;
  group: LedgerDateGroup;
  amount: number; // positive for earned/pending, negative for spent, 0 for cancelled
  requestId?: string;
  redemptionCode?: string;
}

export function getDateGroup(isoDate: string): LedgerDateGroup {
  const now = new Date();
  const target = new Date(isoDate);

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTarget = new Date(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );

  const diffDays = Math.floor(
    (startOfToday.getTime() - startOfTarget.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays <= 0) return 'Today';
  if (diffDays <= 7) return 'This week';
  return 'Earlier';
}

export function getStudentPendingPoints(
  requests: PickupRequest[],
  studentPrn: string
): number {
  return requests
    .filter((r) => r.studentPrn === studentPrn && isActiveStatus(r.status))
    .reduce((sum, r) => sum + r.points.finalTotal, 0);
}

export function getStudentEarnedPoints(
  ledger: LedgerEntry[],
  studentPrn: string
): number {
  return ledger
    .filter((e) => e.studentPrn === studentPrn && e.type === 'earned')
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getStudentSpentPoints(
  ledger: LedgerEntry[],
  studentPrn: string
): number {
  return ledger
    .filter((e) => e.studentPrn === studentPrn && e.type === 'spent')
    .reduce((sum, e) => sum + Math.abs(e.amount), 0);
}

export function getStudentBalance(
  ledger: LedgerEntry[],
  studentPrn: string
): number {
  return Math.max(
    0,
    getStudentEarnedPoints(ledger, studentPrn) -
      getStudentSpentPoints(ledger, studentPrn)
  );
}

export function getStudentActiveRequests(
  requests: PickupRequest[],
  studentPrn: string
): PickupRequest[] {
  return requests.filter(
    (r) => r.studentPrn === studentPrn && isActiveStatus(r.status)
  );
}

export interface CategoryEarningBar {
  categoryId: CategoryId;
  label: string;
  shortLabel: string;
  points: number;
  percentOfMax: number;
}

export function getEarningsByCategory(
  requests: PickupRequest[],
  studentPrn: string
): { bars: CategoryEarningBar[]; bundleBonusesTotal: number } {
  const completed = requests.filter(
    (r) => r.studentPrn === studentPrn && r.status === 'Completed' && r.points.credited
  );

  const totals: Record<CategoryId, number> = {
    clothes: 0,
    electronics: 0,
    books: 0,
    household: 0,
    other: 0,
  };
  let bundleBonusesTotal = 0;

  for (const req of completed) {
    bundleBonusesTotal += req.points.bundleBonus;
    for (const item of req.items) {
      totals[item.category] += item.finalPoints;
    }
  }

  const nonZero = CATEGORIES.map((cat) => ({
    categoryId: cat.id,
    label: cat.label,
    shortLabel: cat.shortLabel,
    points: totals[cat.id],
  })).filter((row) => row.points > 0);

  const maxPoints = nonZero.reduce((m, r) => Math.max(m, r.points), 0);

  const bars: CategoryEarningBar[] = nonZero
    .sort((a, b) => b.points - a.points)
    .map((row) => ({
      ...row,
      percentOfMax: maxPoints > 0 ? Math.round((row.points / maxPoints) * 100) : 0,
    }));

  return { bars, bundleBonusesTotal };
}

export interface MonthlyEarningBar {
  key: string;
  label: string;
  points: number;
  heightPercent: number;
}

export function getLastSixMonthsEarnings(
  ledger: LedgerEntry[],
  studentPrn: string
): MonthlyEarningBar[] {
  const now = new Date();
  const buckets: Array<{ key: string; label: string; year: number; month: number; points: number }> = [];

  for (let offset = 5; offset >= 0; offset--) {
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleDateString('en-IN', { month: 'short' });
    buckets.push({
      key,
      label,
      year: d.getFullYear(),
      month: d.getMonth(),
      points: 0,
    });
  }

  const earned = ledger.filter(
    (e) => e.studentPrn === studentPrn && e.type === 'earned'
  );

  for (const entry of earned) {
    const d = new Date(entry.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) {
      bucket.points += entry.amount;
    }
  }

  const maxPoints = buckets.reduce((m, b) => Math.max(m, b.points), 0);

  return buckets.map((b) => ({
    key: b.key,
    label: b.label,
    points: b.points,
    heightPercent:
      maxPoints > 0 && b.points > 0
        ? Math.max(14, Math.round((b.points / maxPoints) * 100))
        : 0,
  }));
}

export function getActivityFeed(
  requests: PickupRequest[],
  ledger: LedgerEntry[],
  studentPrn: string
): ActivityFeedRow[] {
  const rows: ActivityFeedRow[] = [];

  // Credited & spent ledger entries
  for (const entry of ledger) {
    if (entry.studentPrn !== studentPrn) continue;
    rows.push({
      id: entry.id,
      kind: entry.type === 'earned' ? 'earned' : 'spent',
      title: entry.title,
      subtitle:
        entry.type === 'earned'
          ? `Credited · ${entry.requestId || ''}`
          : `Redeemed · ${entry.redemptionCode || ''}`,
      dateISO: entry.date,
      group: getDateGroup(entry.date),
      amount: entry.type === 'earned' ? entry.amount : -Math.abs(entry.amount),
      requestId: entry.requestId,
      redemptionCode: entry.redemptionCode,
    });
  }

  // Active (pending) and Cancelled requests for that student
  for (const req of requests) {
    if (req.studentPrn !== studentPrn) continue;
    if (isActiveStatus(req.status)) {
      const primaryCat = req.items[0]?.category;
      const catLabel =
        CATEGORIES.find((c) => c.id === primaryCat)?.shortLabel || 'Pickup';
      rows.push({
        id: `pending-${req.id}`,
        kind: 'pending',
        title: `${catLabel} pickup ${req.id}`,
        subtitle: `${req.status} · Credited on completion`,
        dateISO: req.updatedAt,
        group: getDateGroup(req.updatedAt),
        amount: req.points.finalTotal,
        requestId: req.id,
      });
    } else if (req.status === 'Cancelled') {
      rows.push({
        id: `cancelled-${req.id}`,
        kind: 'cancelled',
        title: `Pickup ${req.id}`,
        subtitle: 'Cancelled, no points',
        dateISO: req.updatedAt,
        group: getDateGroup(req.updatedAt),
        amount: 0,
        requestId: req.id,
      });
    }
  }

  rows.sort(
    (a, b) => new Date(b.dateISO).getTime() - new Date(a.dateISO).getTime()
  );

  return rows;
}

export function getTotalIssuedPoints(ledger: LedgerEntry[]): number {
  return ledger
    .filter((e) => e.type === 'earned')
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getStudentRedemptions(
  redemptions: RedemptionRecord[],
  studentPrn: string
): RedemptionRecord[] {
  return redemptions
    .filter((r) => r.studentPrn === studentPrn)
    .sort(
      (a, b) =>
        new Date(b.redeemedAt).getTime() - new Date(a.redeemedAt).getTime()
    );
}
