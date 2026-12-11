export type Institute = 'SCIT' | 'SIIB' | 'SCMHRD';

export type Residence =
  | 'Cherry Blossom Hostel'
  | 'Gerbera Hostel'
  | 'Frangipani Hostel'
  | 'Dahlia Hostel';

export type CategoryId =
  | 'clothes'
  | 'electronics'
  | 'books'
  | 'household'
  | 'other';

export type PickupSpot =
  | 'Cherry Blossom Hostel'
  | 'Dahlia Hostel'
  | 'SIC Campus Gate 1'
  | 'SIC Campus Gate 2'
  | 'SIC Campus Gate 3';

export type TimeSlotId = '10-12' | '12-2' | '2-4' | '4-6';

export type RequestStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Assigned'
  | 'Picked Up'
  | 'Completed'
  | 'Cancelled';

export type PointsState = 'Estimated' | 'Confirmed' | 'Credited';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  image: string;
  alt: string;
  conditions: string[];
  placeholderItem: string;
}

export interface StudentProfile {
  fullName: string;
  email: string;
  institute: Institute;
  prn: string;
  residence: Residence;
  createdAt: string;
}

export interface RequestItem {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  quantity: number;
  condition: string;
  imageUrl?: string;
  estimatedPoints: number;
  finalPoints: number;
}

export interface RequestPointsInfo {
  estimatedTotal: number;
  finalTotal: number;
  bundleBonus: number;
  state: PointsState;
  credited: boolean;
}

export interface Collector {
  id: string;
  name: string;
  role: string;
  phone: string;
}

export interface PickupRequest {
  id: string;
  studentName: string;
  studentEmail: string;
  studentPrn: string;
  institute: Institute;
  residence: Residence;
  items: RequestItem[];
  pickupSpot: PickupSpot;
  pickupDate: string; // YYYY-MM-DD
  timeSlot: TimeSlotId;
  instructions?: string;
  status: RequestStatus;
  collectorId?: string;
  collectorName?: string;
  points: RequestPointsInfo;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerEntry {
  id: string;
  studentPrn: string;
  type: 'earned' | 'spent';
  title: string;
  amount: number; // positive for earned, negative for spent
  date: string; // ISO
  requestId?: string;
  redemptionCode?: string;
}

export interface RewardCatalogItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  image: string;
  alt: string;
}

export interface RedemptionRecord {
  id: string;
  studentPrn: string;
  rewardId: string;
  rewardName: string;
  cost: number;
  code: string;
  redeemedAt: string;
}

export interface TimeSlotMeta {
  id: TimeSlotId;
  label: string;
  window: string;
  maxCapacity: number;
}

export const INSTITUTES: Institute[] = ['SCIT', 'SIIB', 'SCMHRD'];

export const RESIDENCES: Residence[] = [
  'Cherry Blossom Hostel',
  'Gerbera Hostel',
  'Frangipani Hostel',
  'Dahlia Hostel',
];

export const PICKUP_SPOTS: PickupSpot[] = [
  'Cherry Blossom Hostel',
  'Dahlia Hostel',
  'SIC Campus Gate 1',
  'SIC Campus Gate 2',
  'SIC Campus Gate 3',
];

export const TIME_SLOTS: TimeSlotMeta[] = [
  { id: '10-12', label: '10–12', window: '10:00 AM – 12:00 PM', maxCapacity: 2 },
  { id: '12-2', label: '12–2', window: '12:00 PM – 2:00 PM', maxCapacity: 2 },
  { id: '2-4', label: '2–4', window: '2:00 PM – 4:00 PM', maxCapacity: 2 },
  { id: '4-6', label: '4–6', window: '4:00 PM – 6:00 PM', maxCapacity: 2 },
];

export const COLLECTORS: Collector[] = [
  { id: 'col-1', name: 'Aarav Kulkarni', role: 'Campus Lead', phone: '+91 98230 41209' },
  { id: 'col-2', name: 'Sneha Deshmukh', role: 'Logistics Coordinator', phone: '+91 97654 18932' },
  { id: 'col-3', name: 'Rohan Joshi', role: 'Reuse Volunteer', phone: '+91 98501 77410' },
];

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'clothes',
    label: 'Used Clothes',
    shortLabel: 'Clothes',
    description: 'Clean winter wear, formals, kurtas, and everyday cottons.',
    image: '/images/cat-clothes.jpg',
    alt: 'Neatly folded cotton and linen shirts on a warm wooden bench in sunlight',
    conditions: ['New', 'Good', 'Used'],
    placeholderItem: 'e.g. Navy blazer & 3 cotton shirts',
  },
  {
    id: 'electronics',
    label: 'Electronics',
    shortLabel: 'Electronics',
    description: 'Working or repairable study lamps, cables, keyboards, headphones.',
    image: '/images/cat-electronics.jpg',
    alt: 'Minimal silver laptop, over-ear headphones, and coiled cables on a sunlit desk',
    conditions: ['Working', 'Repairable', 'Non-working'],
    placeholderItem: 'e.g. Logitech wireless keyboard & USB-C hub',
  },
  {
    id: 'books',
    label: 'Books & Stationery',
    shortLabel: 'Books',
    description: 'Case comp guides, reference textbooks, unused notebooks, binders.',
    image: '/images/cat-books.jpg',
    alt: 'Stack of hardcover textbooks and kraft notebooks on a warm wooden table',
    conditions: ['New', 'Good', 'Used'],
    placeholderItem: 'e.g. Marketing Management & 4 spiral notebooks',
  },
  {
    id: 'household',
    label: 'Household Items',
    shortLabel: 'Household',
    description: 'Kettles, storage baskets, hangers, desk organizers, mugs.',
    image: '/images/cat-household.jpg',
    alt: 'Matte ceramic kettle, folded towel, small wooden lamp, and woven basket',
    conditions: ['New', 'Good', 'Used'],
    placeholderItem: 'e.g. Electric kettle & woven laundry basket',
  },
  {
    id: 'other',
    label: 'Other Reusable Items',
    shortLabel: 'Other',
    description: 'Insulated bottles, canvas totes, umbrellas, yoga mats, sports gear.',
    image: '/images/cat-other.jpg',
    alt: 'Stainless steel bottle, canvas tote bag, umbrella, and yoga mat on a stone bench',
    conditions: ['New', 'Good', 'Used'],
    placeholderItem: 'e.g. 1L steel bottle & canvas tote bag',
  },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = CATEGORIES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<CategoryId, CategoryMeta>
);

export const REWARDS_CATALOG: RewardCatalogItem[] = [
  {
    id: 'rew-chai',
    name: 'Chai and snack coupon',
    description: 'One hot masala chai with a warm campus snack at the courtyard stall.',
    cost: 40,
    image: '/images/rew-chai.jpg',
    alt: 'Steaming clay cup of spiced masala chai with a flaky snack on a wooden tray',
  },
  {
    id: 'rew-meal',
    name: 'Canteen meal voucher',
    description: 'Redeem for a full hot lunch bowl or thali at the SIC main canteen.',
    cost: 70,
    image: '/images/rew-meal.jpg',
    alt: 'Wholesome warm campus lunch bowl on a ceramic plate in natural sunlight',
  },
  {
    id: 'rew-print',
    name: 'Print credits (100 pages)',
    description: '100 black-and-white print pages at the academic block reprography desk.',
    cost: 80,
    image: '/images/rew-print.jpg',
    alt: 'Neatly stacked cream A4 paper sheets and study packet on a sunlit timber desk',
  },
  {
    id: 'rew-stationery',
    name: 'Campus stationery kit',
    description: 'Two recycled kraft notebooks, wooden pencils, and brass clips.',
    cost: 140,
    image: '/images/rew-stationery.jpg',
    alt: 'Recycled kraft notebooks and wooden pencils arranged on warm linen',
  },
  {
    id: 'rew-tote',
    name: 'Organic cotton tote bag',
    description: 'Heavyweight unbleached canvas tote sized for a 15-inch laptop and books.',
    cost: 220,
    image: '/images/rew-tote.jpg',
    alt: 'Unbleached organic cotton tote bag hanging from a wooden peg in morning light',
  },
  {
    id: 'rew-tree',
    name: 'Tree planted in your name',
    description: 'A native sapling planted on the Hinjewadi ridge with a batch tag.',
    cost: 350,
    image: '/images/rew-tree.jpg',
    alt: 'Young green sapling in a terracotta pot in soft natural sunlight',
  },
];

export const ADMIN_DEMO_CREDENTIALS = {
  email: 'admin@sic.campuscycle.in',
  passcode: 'sic-cycle-2026',
};

export const DEMO_STUDENT: StudentProfile = {
  fullName: 'Ananya Sharma',
  email: 'ananya.sharma@scit.edu',
  institute: 'SCIT',
  prn: '24030142018',
  residence: 'Cherry Blossom Hostel',
  createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 60).toISOString(),
};

export function getOffsetDateISO(daysFromToday: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysFromToday);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function daysAgoISO(days: number): string {
  return new Date(Date.now() - 1000 * 60 * 60 * 24 * days).toISOString();
}

export function createSeedRequests(): PickupRequest[] {
  const today = getOffsetDateISO(0);
  const tomorrow = getOffsetDateISO(1);
  const day2 = getOffsetDateISO(2);
  const day3 = getOffsetDateISO(3);
  const yesterday = getOffsetDateISO(-1);
  const days18Ago = getOffsetDateISO(-18);
  const days52Ago = getOffsetDateISO(-52);

  return [
    // Demo student active request (Today, Pending -> 170 pts estimated)
    {
      id: 'CC-1001',
      studentName: DEMO_STUDENT.fullName,
      studentEmail: DEMO_STUDENT.email,
      studentPrn: DEMO_STUDENT.prn,
      institute: DEMO_STUDENT.institute,
      residence: DEMO_STUDENT.residence,
      items: [
        {
          id: 'item-1001-a',
          category: 'electronics',
          name: 'Braided USB-C Dock & Laptop Stand',
          description: 'Aluminum foldable stand and 6-in-1 hub, both working cleanly.',
          quantity: 1,
          condition: 'Working',
          imageUrl: '/images/cat-electronics.jpg',
          estimatedPoints: 120,
          finalPoints: 120,
        },
        {
          id: 'item-1001-b',
          category: 'books',
          name: 'ITIL v4 & Cloud Architecture Prep Set',
          description: 'Clean margins, no torn pages, includes 2 unused grid pads.',
          quantity: 2,
          condition: 'Good',
          imageUrl: '/images/cat-books.jpg',
          estimatedPoints: 30,
          finalPoints: 30,
        },
      ],
      pickupSpot: 'Cherry Blossom Hostel',
      pickupDate: tomorrow,
      timeSlot: '10-12',
      instructions: 'Near the ground-floor notice board. Call once downstairs.',
      status: 'Pending',
      points: {
        estimatedTotal: 170,
        finalTotal: 170,
        bundleBonus: 20,
        state: 'Estimated',
        credited: false,
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 55).toISOString(),
    },

    // Demo student completed #2 (18 days ago, admin-adjusted item 120 -> 100 -> 220 pts credited)
    {
      id: 'CC-1002',
      studentName: DEMO_STUDENT.fullName,
      studentEmail: DEMO_STUDENT.email,
      studentPrn: DEMO_STUDENT.prn,
      institute: DEMO_STUDENT.institute,
      residence: DEMO_STUDENT.residence,
      items: [
        {
          id: 'item-1002-a',
          category: 'electronics',
          name: 'Wired Studio Headphones',
          description: 'Clean cushions, slight wear near 3.5mm jack.',
          quantity: 1,
          condition: 'Working',
          imageUrl: '/images/cat-electronics.jpg',
          estimatedPoints: 120,
          finalPoints: 100, // Admin adjusted after inspection
        },
        {
          id: 'item-1002-b',
          category: 'clothes',
          name: 'Winter Fleece Pullover & Cotton Shirts',
          description: 'Freshly laundered and folded.',
          quantity: 4,
          condition: 'Good',
          imageUrl: '/images/cat-clothes.jpg',
          estimatedPoints: 100,
          finalPoints: 100,
        },
      ],
      pickupSpot: 'Cherry Blossom Hostel',
      pickupDate: days18Ago,
      timeSlot: '2-4',
      status: 'Completed',
      collectorId: 'col-1',
      collectorName: 'Aarav Kulkarni',
      points: {
        estimatedTotal: 240,
        finalTotal: 220,
        bundleBonus: 20,
        state: 'Credited',
        credited: true,
      },
      createdAt: daysAgoISO(19),
      updatedAt: daysAgoISO(18),
    },

    // Demo student completed #1 (52 days ago -> 110 pts credited)
    {
      id: 'CC-1003',
      studentName: DEMO_STUDENT.fullName,
      studentEmail: DEMO_STUDENT.email,
      studentPrn: DEMO_STUDENT.prn,
      institute: DEMO_STUDENT.institute,
      residence: DEMO_STUDENT.residence,
      items: [
        {
          id: 'item-1003-a',
          category: 'books',
          name: 'Data Structures & SQL Reference Pack',
          description: 'Two clean textbooks with bookmark tabs removed.',
          quantity: 2,
          condition: 'Good',
          imageUrl: '/images/cat-books.jpg',
          estimatedPoints: 30,
          finalPoints: 30,
        },
        {
          id: 'item-1003-b',
          category: 'household',
          name: 'Electric Kettle & Desk Organizer',
          description: 'Descaled and wiped clean.',
          quantity: 2,
          condition: 'Good',
          imageUrl: '/images/cat-household.jpg',
          estimatedPoints: 60,
          finalPoints: 60,
        },
      ],
      pickupSpot: 'SIC Campus Gate 1',
      pickupDate: days52Ago,
      timeSlot: '12-2',
      status: 'Completed',
      collectorId: 'col-2',
      collectorName: 'Sneha Deshmukh',
      points: {
        estimatedTotal: 110,
        finalTotal: 110,
        bundleBonus: 20,
        state: 'Credited',
        credited: true,
      },
      createdAt: daysAgoISO(53),
      updatedAt: daysAgoISO(52),
    },

    // Demo student cancelled request (9 days ago -> 0 pts)
    {
      id: 'CC-1004',
      studentName: DEMO_STUDENT.fullName,
      studentEmail: DEMO_STUDENT.email,
      studentPrn: DEMO_STUDENT.prn,
      institute: DEMO_STUDENT.institute,
      residence: DEMO_STUDENT.residence,
      items: [
        {
          id: 'item-1004-a',
          category: 'other',
          name: 'Canvas Tote & Umbrella',
          description: 'Kept for rainy commute instead.',
          quantity: 2,
          condition: 'Good',
          imageUrl: '/images/cat-other.jpg',
          estimatedPoints: 20,
          finalPoints: 0,
        },
      ],
      pickupSpot: 'Cherry Blossom Hostel',
      pickupDate: day3,
      timeSlot: '12-2',
      status: 'Cancelled',
      points: {
        estimatedTotal: 20,
        finalTotal: 0,
        bundleBonus: 0,
        state: 'Estimated',
        credited: false,
      },
      createdAt: daysAgoISO(10),
      updatedAt: daysAgoISO(9),
    },

    // Other campus students (keeps tomorrow 10-12 full alongside CC-1001, etc.)
    {
      id: 'CC-1005',
      studentName: 'Kabir Malhotra',
      studentEmail: 'kabir.malhotra@scmhrd.edu',
      studentPrn: '24020441052',
      institute: 'SCMHRD',
      residence: 'Dahlia Hostel',
      items: [
        {
          id: 'item-1005-a',
          category: 'clothes',
          name: 'Formal Blazers & Cotton Shirts',
          description: 'Freshly laundered placement formals, size M/40.',
          quantity: 4,
          condition: 'New',
          imageUrl: '/images/cat-clothes.jpg',
          estimatedPoints: 160,
          finalPoints: 160,
        },
      ],
      pickupSpot: 'Dahlia Hostel',
      pickupDate: tomorrow,
      timeSlot: '10-12', // Makes tomorrow 10-12 full (2/2)
      instructions: 'Lobby reception desk.',
      status: 'Confirmed',
      points: {
        estimatedTotal: 160,
        finalTotal: 160,
        bundleBonus: 0,
        state: 'Confirmed',
        credited: false,
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    },
    {
      id: 'CC-1006',
      studentName: 'Meera Nair',
      studentEmail: 'meera.nair@siib.ac.in',
      studentPrn: '24020241089',
      institute: 'SIIB',
      residence: 'Gerbera Hostel',
      items: [
        {
          id: 'item-1006-a',
          category: 'household',
          name: 'Prestige 1.2L Electric Kettle & Desk Lamp',
          description: 'Descaled and wiped down, warm LED bulb included.',
          quantity: 2,
          condition: 'Good',
          imageUrl: '/images/cat-household.jpg',
          estimatedPoints: 60,
          finalPoints: 60,
        },
        {
          id: 'item-1006-b',
          category: 'other',
          name: 'Canvas Tote Bags & Cork Yoga Mat',
          description: 'Lightly used during semester 1.',
          quantity: 2,
          condition: 'Good',
          imageUrl: '/images/cat-other.jpg',
          estimatedPoints: 20,
          finalPoints: 20,
        },
      ],
      pickupSpot: 'SIC Campus Gate 1',
      pickupDate: day2,
      timeSlot: '2-4',
      instructions: 'Wait near the shaded bench by Gate 1 security cabin.',
      status: 'Assigned',
      collectorId: 'col-1',
      collectorName: 'Aarav Kulkarni',
      points: {
        estimatedTotal: 100,
        finalTotal: 100,
        bundleBonus: 20,
        state: 'Confirmed',
        credited: false,
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: 'CC-1007',
      studentName: 'Siddharth Rao',
      studentEmail: 'siddharth.rao@scit.edu',
      studentPrn: '24030142104',
      institute: 'SCIT',
      residence: 'Frangipani Hostel',
      items: [
        {
          id: 'item-1007-a',
          category: 'electronics',
          name: 'Over-ear Wired Headphones & Mechanical Keycaps',
          description: 'Headphone jack needs slight wiggle, great for repair club.',
          quantity: 2,
          condition: 'Repairable',
          imageUrl: '/images/cat-electronics.jpg',
          estimatedPoints: 120,
          finalPoints: 120,
        },
      ],
      pickupSpot: 'SIC Campus Gate 2',
      pickupDate: today,
      timeSlot: '4-6',
      status: 'Picked Up',
      collectorId: 'col-2',
      collectorName: 'Sneha Deshmukh',
      points: {
        estimatedTotal: 120,
        finalTotal: 120,
        bundleBonus: 0,
        state: 'Confirmed',
        credited: false,
      },
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    },
    {
      id: 'CC-1008',
      studentName: 'Riya Chatterjee',
      studentEmail: 'riya.chatterjee@siib.ac.in',
      studentPrn: '24020241117',
      institute: 'SIIB',
      residence: 'Cherry Blossom Hostel',
      items: [
        {
          id: 'item-1008-a',
          category: 'clothes',
          name: 'Winter Fleece Pullovers & Kurtas',
          description: 'Washed and folded in a cloth bag.',
          quantity: 5,
          condition: 'Good',
          imageUrl: '/images/cat-clothes.jpg',
          estimatedPoints: 125,
          finalPoints: 125,
        },
      ],
      pickupSpot: 'Cherry Blossom Hostel',
      pickupDate: yesterday,
      timeSlot: '4-6',
      status: 'Completed',
      collectorId: 'col-3',
      collectorName: 'Rohan Joshi',
      points: {
        estimatedTotal: 125,
        finalTotal: 125,
        bundleBonus: 0,
        state: 'Credited',
        credited: true,
      },
      createdAt: daysAgoISO(3),
      updatedAt: daysAgoISO(1),
    },
  ];
}

export function createSeedLedger(): LedgerEntry[] {
  return [
    {
      id: 'led-1003',
      studentPrn: DEMO_STUDENT.prn,
      type: 'earned',
      title: 'Books & Household pickup CC-1003',
      amount: 110,
      date: daysAgoISO(52),
      requestId: 'CC-1003',
    },
    {
      id: 'led-1002',
      studentPrn: DEMO_STUDENT.prn,
      type: 'earned',
      title: 'Electronics & Clothes pickup CC-1002',
      amount: 220,
      date: daysAgoISO(18),
      requestId: 'CC-1002',
    },
    {
      id: 'led-rw-1',
      studentPrn: DEMO_STUDENT.prn,
      type: 'spent',
      title: 'Redeemed: Canteen meal voucher',
      amount: -70,
      date: daysAgoISO(4),
      redemptionCode: 'CC-RW-4821',
    },
    {
      id: 'led-1008',
      studentPrn: '24020241117',
      type: 'earned',
      title: 'Clothes pickup CC-1008',
      amount: 125,
      date: daysAgoISO(1),
      requestId: 'CC-1008',
    },
  ];
}

export function createSeedRedemptions(): RedemptionRecord[] {
  return [
    {
      id: 'red-1',
      studentPrn: DEMO_STUDENT.prn,
      rewardId: 'rew-meal',
      rewardName: 'Canteen meal voucher',
      cost: 70,
      code: 'CC-RW-4821',
      redeemedAt: daysAgoISO(4),
    },
  ];
}

// Seeded slot reservations so tomorrow 4-6 & day2 12-2 visibly show as Full
export function getSeededSlotOccupancy(dateISO: string, slotId: TimeSlotId): number {
  const tomorrow = getOffsetDateISO(1);
  const day2 = getOffsetDateISO(2);
  if (dateISO === tomorrow && slotId === '4-6') return 2;
  if (dateISO === day2 && slotId === '12-2') return 2;
  return 0;
}

export const SEEDED_PRNS = [
  '24030142018',
  '24020441052',
  '24020241089',
  '24030142104',
  '24020241117',
];
