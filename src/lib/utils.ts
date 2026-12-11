import {
  CATEGORY_MAP,
  PickupRequest,
  RequestStatus,
  TIME_SLOTS,
  TimeSlotId,
  getOffsetDateISO,
  getSeededSlotOccupancy,
} from '../data/seed';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const STATUS_FLOW: RequestStatus[] = [
  'Pending',
  'Confirmed',
  'Assigned',
  'Picked Up',
  'Completed',
];

export function getNextStatus(current: RequestStatus): RequestStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

export function isActiveStatus(status: RequestStatus): boolean {
  return status !== 'Completed' && status !== 'Cancelled';
}

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
}

export function getDateChips(days = 7): Array<{
  iso: string;
  weekday: string;
  dayNum: string;
  month: string;
  isToday: boolean;
}> {
  const list = [];
  for (let i = 0; i < days; i++) {
    const iso = getOffsetDateISO(i);
    const [y, m, d] = iso.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    list.push({
      iso,
      weekday: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : date.toLocaleDateString('en-IN', { weekday: 'short' }),
      dayNum: String(d),
      month: date.toLocaleDateString('en-IN', { month: 'short' }),
      isToday: i === 0,
    });
  }
  return list;
}

export function getSlotRemainingCapacity(
  requests: PickupRequest[],
  dateISO: string,
  slotId: TimeSlotId
): number {
  const slotMeta = TIME_SLOTS.find((s) => s.id === slotId);
  if (!slotMeta) return 0;
  const activeInSlot = requests.filter(
    (r) =>
      r.pickupDate === dateISO &&
      r.timeSlot === slotId &&
      r.status !== 'Cancelled'
  ).length;
  const seededExtra = getSeededSlotOccupancy(dateISO, slotId);
  return Math.max(0, slotMeta.maxCapacity - activeInSlot - seededExtra);
}

export function getTimeSlotLabel(slotId: TimeSlotId): string {
  return TIME_SLOTS.find((s) => s.id === slotId)?.window ?? slotId;
}

export function getRequestThumbnail(request: PickupRequest): string {
  const firstWithPhoto = request.items.find((item) => item.imageUrl);
  if (firstWithPhoto?.imageUrl) return firstWithPhoto.imageUrl;
  const firstCategory = request.items[0]?.category ?? 'other';
  return CATEGORY_MAP[firstCategory].image;
}

export function getTotalItemCount(request: PickupRequest): number {
  return request.items.reduce((sum, item) => sum + item.quantity, 0);
}
