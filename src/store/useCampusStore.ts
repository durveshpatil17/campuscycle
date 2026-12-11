import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  CATEGORIES,
  COLLECTORS,
  CategoryId,
  DEMO_STUDENT,
  LedgerEntry,
  PickupRequest,
  PickupSpot,
  REWARDS_CATALOG,
  RedemptionRecord,
  RequestItem,
  RequestStatus,
  RewardCatalogItem,
  SEEDED_PRNS,
  StudentProfile,
  TimeSlotId,
  createSeedLedger,
  createSeedRedemptions,
  createSeedRequests,
  getOffsetDateISO,
} from '../data/seed';
import { calculateRequestEstimate, estimatePoints } from '../lib/rewards';
import { getStudentBalance } from '../lib/pointsSelectors';

export type DraftItemInput = Omit<RequestItem, 'id' | 'estimatedPoints' | 'finalPoints'>;

export interface DraftState {
  selectedCategory: CategoryId;
  items: RequestItem[];
  pickupSpot: PickupSpot;
  pickupDate: string;
  timeSlot: TimeSlotId | null;
  instructions: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'warning';
}

export interface StatusNotification {
  requestId: string;
  status: RequestStatus;
  creditedAmount?: number;
  seen: boolean;
}

interface CampusStoreState {
  student: StudentProfile | null;
  registeredPrns: string[];
  requests: PickupRequest[];
  ledger: LedgerEntry[];
  rewards: RewardCatalogItem[];
  redemptions: RedemptionRecord[];
  nextIdNumber: number;
  draft: DraftState;
  adminAuthenticated: boolean;
  toast: ToastMessage | null;
  pendingStatusNotification: StatusNotification | null;
  hasUnreadPointsDot: boolean;

  registerStudent: (profile: Omit<StudentProfile, 'createdAt'>) => { ok: boolean; error?: string };
  loginDemoStudent: () => void;
  logoutStudent: () => void;

  setDraftCategory: (category: CategoryId) => void;
  addDraftItem: (item: DraftItemInput) => void;
  removeDraftItem: (itemId: string) => void;
  updateDraftSchedule: (patch: Partial<Pick<DraftState, 'pickupSpot' | 'pickupDate' | 'timeSlot' | 'instructions'>>) => void;
  clearDraft: () => void;

  submitRequest: () => PickupRequest | null;
  cancelRequest: (requestId: string) => void;
  redeemReward: (rewardId: string) => RedemptionRecord | null;
  clearUnreadPointsDot: () => void;

  adminLogin: (email: string, passcode: string) => boolean;
  adminLogout: () => void;
  adminUpdateItemPoints: (requestId: string, itemId: string, finalPoints: number) => void;
  adminUpdateStatus: (requestId: string, status: RequestStatus) => void;
  adminReschedule: (
    requestId: string,
    patch: { pickupSpot: PickupSpot; pickupDate: string; timeSlot: TimeSlotId }
  ) => void;
  adminAssignCollector: (requestId: string, collectorId: string) => void;

  showToast: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: () => void;
  consumeStatusNotification: () => void;
  resetDemoData: () => void;
}

function createInitialDraft(residence?: StudentProfile['residence']): DraftState {
  const defaultSpot: PickupSpot =
    residence === 'Dahlia Hostel' ? 'Dahlia Hostel' : 'Cherry Blossom Hostel';
  return {
    selectedCategory: 'clothes',
    items: [],
    pickupSpot: defaultSpot,
    pickupDate: getOffsetDateISO(1),
    timeSlot: null,
    instructions: '',
  };
}

export const useCampusStore = create<CampusStoreState>()(
  persist(
    (set, get) => ({
      student: DEMO_STUDENT,
      registeredPrns: [...SEEDED_PRNS],
      requests: createSeedRequests(),
      ledger: createSeedLedger(),
      rewards: REWARDS_CATALOG,
      redemptions: createSeedRedemptions(),
      nextIdNumber: 1009,
      draft: createInitialDraft(DEMO_STUDENT.residence),
      adminAuthenticated: false,
      toast: null,
      pendingStatusNotification: null,
      hasUnreadPointsDot: false,

      registerStudent: (profile) => {
        const cleanPrn = profile.prn.trim();
        const existingPrns = get().registeredPrns;
        if (existingPrns.includes(cleanPrn)) {
          return {
            ok: false,
            error: 'This PRN is already registered with CampusCycle.',
          };
        }
        const newStudent: StudentProfile = {
          ...profile,
          prn: cleanPrn,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          student: newStudent,
          registeredPrns: [...state.registeredPrns, cleanPrn],
          draft: createInitialDraft(newStudent.residence),
          hasUnreadPointsDot: false,
        }));
        return { ok: true };
      },

      loginDemoStudent: () => {
        set({
          student: DEMO_STUDENT,
          draft: createInitialDraft(DEMO_STUDENT.residence),
        });
      },

      logoutStudent: () => {
        set({
          student: null,
          draft: createInitialDraft(),
          hasUnreadPointsDot: false,
        });
      },

      setDraftCategory: (category) => {
        set((state) => ({
          draft: { ...state.draft, selectedCategory: category },
        }));
      },

      addDraftItem: (item) => {
        const est = estimatePoints({
          category: item.category,
          condition: item.condition,
          quantity: item.quantity,
        });
        const newItem: RequestItem = {
          ...item,
          id: `draft-item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          estimatedPoints: est.totalPoints,
          finalPoints: est.totalPoints,
        };
        set((state) => ({
          draft: {
            ...state.draft,
            items: [...state.draft.items, newItem],
          },
        }));
      },

      removeDraftItem: (itemId) => {
        set((state) => ({
          draft: {
            ...state.draft,
            items: state.draft.items.filter((i) => i.id !== itemId),
          },
        }));
      },

      updateDraftSchedule: (patch) => {
        set((state) => ({
          draft: { ...state.draft, ...patch },
        }));
      },

      clearDraft: () => {
        const residence = get().student?.residence;
        set({ draft: createInitialDraft(residence) });
      },

      submitRequest: () => {
        const { student, draft, nextIdNumber } = get();
        if (!student || draft.items.length === 0 || !draft.timeSlot) {
          return null;
        }
        const now = new Date().toISOString();
        const newId = `CC-${nextIdNumber}`;
        const summary = calculateRequestEstimate(draft.items);

        const created: PickupRequest = {
          id: newId,
          studentName: student.fullName,
          studentEmail: student.email,
          studentPrn: student.prn,
          institute: student.institute,
          residence: student.residence,
          items: draft.items,
          pickupSpot: draft.pickupSpot,
          pickupDate: draft.pickupDate,
          timeSlot: draft.timeSlot,
          instructions: draft.instructions.trim() || undefined,
          status: 'Pending',
          points: {
            estimatedTotal: summary.total,
            finalTotal: summary.total,
            bundleBonus: summary.bundleBonus,
            state: 'Estimated',
            credited: false,
          },
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          requests: [created, ...state.requests],
          nextIdNumber: state.nextIdNumber + 1,
          draft: createInitialDraft(student.residence),
        }));
        return created;
      },

      cancelRequest: (requestId) => {
        const now = new Date().toISOString();
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === requestId && r.status === 'Pending'
              ? {
                  ...r,
                  status: 'Cancelled',
                  points: {
                    ...r.points,
                    finalTotal: 0,
                    bundleBonus: 0,
                    credited: false,
                  },
                  updatedAt: now,
                }
              : r
          ),
          toast: {
            id: `toast-${Date.now()}`,
            message: `Request ${requestId} was cancelled.`,
            tone: 'info',
          },
        }));
      },

      redeemReward: (rewardId) => {
        const { student, rewards, ledger } = get();
        if (!student) return null;
        const reward = rewards.find((r) => r.id === rewardId);
        if (!reward) return null;

        const currentBalance = getStudentBalance(ledger, student.prn);
        if (currentBalance < reward.cost) {
          return null;
        }

        const now = new Date().toISOString();
        const randomDigits = Math.floor(1000 + Math.random() * 9000);
        const code = `CC-RW-${randomDigits}`;

        const record: RedemptionRecord = {
          id: `red-${Date.now()}`,
          studentPrn: student.prn,
          rewardId: reward.id,
          rewardName: reward.name,
          cost: reward.cost,
          code,
          redeemedAt: now,
        };

        const ledgerItem: LedgerEntry = {
          id: `led-rw-${Date.now()}`,
          studentPrn: student.prn,
          type: 'spent',
          title: `Redeemed: ${reward.name}`,
          amount: -reward.cost,
          date: now,
          redemptionCode: code,
        };

        set((state) => ({
          redemptions: [record, ...state.redemptions],
          ledger: [ledgerItem, ...state.ledger],
          toast: {
            id: `toast-${Date.now()}`,
            message: `${reward.name} redeemed · Code ${code}`,
            tone: 'success',
          },
        }));

        return record;
      },

      clearUnreadPointsDot: () => {
        if (get().hasUnreadPointsDot) {
          set({ hasUnreadPointsDot: false });
        }
      },

      adminLogin: (email, passcode) => {
        const ok =
          email.trim().toLowerCase() === 'admin@sic.campuscycle.in' &&
          passcode.trim() === 'sic-cycle-2026';
        if (ok) {
          set({ adminAuthenticated: true });
        }
        return ok;
      },

      adminLogout: () => {
        set({ adminAuthenticated: false });
      },

      adminUpdateItemPoints: (requestId, itemId, finalPoints) => {
        const sanitized = Math.max(0, Math.min(5000, Math.round(finalPoints || 0)));
        const now = new Date().toISOString();

        set((state) => ({
          requests: state.requests.map((r) => {
            if (r.id !== requestId || r.points.credited || r.status === 'Cancelled') {
              return r;
            }
            const nextItems = r.items.map((item) =>
              item.id === itemId ? { ...item, finalPoints: sanitized } : item
            );
            const itemsSum = nextItems.reduce((sum, i) => sum + i.finalPoints, 0);
            const nextTotal = itemsSum + r.points.bundleBonus;

            return {
              ...r,
              items: nextItems,
              points: {
                ...r.points,
                finalTotal: nextTotal,
                state: 'Confirmed',
              },
              updatedAt: now,
            };
          }),
        }));
      },

      adminUpdateStatus: (requestId, status) => {
        const now = new Date().toISOString();
        const state = get();
        const target = state.requests.find((r) => r.id === requestId);
        if (!target) return;

        let newLedger = state.ledger;
        let creditedAmount: number | undefined = undefined;
        let nextPoints = target.points;

        // Credit points automatically on transition to Completed, preventing double credit
        if (status === 'Completed' && !target.points.credited) {
          const amountToCredit = target.points.finalTotal;
          creditedAmount = amountToCredit;
          nextPoints = {
            ...target.points,
            state: 'Credited',
            credited: true,
          };

          const distinctCats = Array.from(
            new Set(target.items.map((i) => i.category))
          );
          const catTitle = distinctCats
            .slice(0, 2)
            .map((c) => CATEGORIES.find((cat) => cat.id === c)?.shortLabel || c)
            .join(' & ');

          const alreadyInLedger = state.ledger.some(
            (l) => l.requestId === target.id && l.type === 'earned'
          );
          if (!alreadyInLedger && amountToCredit > 0) {
            const entry: LedgerEntry = {
              id: `led-${target.id}-${Date.now()}`,
              studentPrn: target.studentPrn,
              type: 'earned',
              title: `${catTitle || 'Campus'} pickup ${target.id}`,
              amount: amountToCredit,
              date: now,
              requestId: target.id,
            };
            newLedger = [entry, ...state.ledger];
          }
        } else if (status === 'Cancelled' && !target.points.credited) {
          nextPoints = {
            ...target.points,
            finalTotal: 0,
            bundleBonus: 0,
            credited: false,
          };
        } else if (
          (status === 'Confirmed' || status === 'Assigned' || status === 'Picked Up') &&
          !target.points.credited
        ) {
          nextPoints = {
            ...target.points,
            state: target.points.state === 'Credited' ? 'Credited' : 'Confirmed',
          };
        }

        const isForActiveStudent = state.student?.prn === target.studentPrn;

        set({
          requests: state.requests.map((r) =>
            r.id === requestId
              ? { ...r, status, points: nextPoints, updatedAt: now }
              : r
          ),
          ledger: newLedger,
          toast: {
            id: `toast-${Date.now()}`,
            message: creditedAmount
              ? `${requestId} completed · +${creditedAmount} points credited`
              : `${requestId} updated to ${status}`,
            tone: 'success',
          },
          pendingStatusNotification: {
            requestId,
            status,
            creditedAmount,
            seen: false,
          },
          hasUnreadPointsDot:
            state.hasUnreadPointsDot || Boolean(creditedAmount && isForActiveStudent),
        });
      },

      adminReschedule: (requestId, patch) => {
        const now = new Date().toISOString();
        set((state) => ({
          requests: state.requests.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  pickupSpot: patch.pickupSpot,
                  pickupDate: patch.pickupDate,
                  timeSlot: patch.timeSlot,
                  status: r.status === 'Pending' ? 'Confirmed' : r.status,
                  points:
                    !r.points.credited && r.points.state === 'Estimated'
                      ? { ...r.points, state: 'Confirmed' }
                      : r.points,
                  updatedAt: now,
                }
              : r
          ),
          toast: {
            id: `toast-${Date.now()}`,
            message: `${requestId} pickup slot updated`,
            tone: 'success',
          },
          pendingStatusNotification: {
            requestId,
            status: 'Confirmed',
            seen: false,
          },
        }));
      },

      adminAssignCollector: (requestId, collectorId) => {
        const collector = COLLECTORS.find((c) => c.id === collectorId);
        if (!collector) return;
        const now = new Date().toISOString();
        set((state) => ({
          requests: state.requests.map((r) => {
            if (r.id !== requestId) return r;
            const nextStatus: RequestStatus =
              r.status === 'Pending' || r.status === 'Confirmed'
                ? 'Assigned'
                : r.status;
            return {
              ...r,
              collectorId: collector.id,
              collectorName: collector.name,
              status: nextStatus,
              points:
                !r.points.credited && r.points.state === 'Estimated'
                  ? { ...r.points, state: 'Confirmed' }
                  : r.points,
              updatedAt: now,
            };
          }),
          toast: {
            id: `toast-${Date.now()}`,
            message: `Assigned ${collector.name} to ${requestId}`,
            tone: 'success',
          },
          pendingStatusNotification: {
            requestId,
            status: 'Assigned',
            seen: false,
          },
        }));
      },

      showToast: (message, tone = 'info') => {
        set({
          toast: {
            id: `toast-${Date.now()}`,
            message,
            tone,
          },
        });
      },

      dismissToast: () => set({ toast: null }),

      consumeStatusNotification: () => {
        const pending = get().pendingStatusNotification;
        if (!pending || pending.seen) return;
        const message = pending.creditedAmount
          ? `+${pending.creditedAmount} points added`
          : `Pickup ${pending.requestId} is now ${pending.status}`;
        set({
          pendingStatusNotification: { ...pending, seen: true },
          toast: {
            id: `toast-${Date.now()}`,
            message,
            tone: 'success',
          },
        });
      },

      resetDemoData: () => {
        set({
          student: DEMO_STUDENT,
          registeredPrns: [...SEEDED_PRNS],
          requests: createSeedRequests(),
          ledger: createSeedLedger(),
          rewards: REWARDS_CATALOG,
          redemptions: createSeedRedemptions(),
          nextIdNumber: 1009,
          draft: createInitialDraft(DEMO_STUDENT.residence),
          pendingStatusNotification: null,
          hasUnreadPointsDot: false,
          toast: {
            id: `toast-${Date.now()}`,
            message: 'Demo data restored to initial state.',
            tone: 'info',
          },
        });
      },
    }),
    {
      name: 'campuscycle-storage-v2',
      partialize: (state) => ({
        student: state.student,
        registeredPrns: state.registeredPrns,
        requests: state.requests,
        ledger: state.ledger,
        redemptions: state.redemptions,
        nextIdNumber: state.nextIdNumber,
        draft: state.draft,
        adminAuthenticated: state.adminAuthenticated,
        pendingStatusNotification: state.pendingStatusNotification,
        hasUnreadPointsDot: state.hasUnreadPointsDot,
      }),
    }
  )
);
