import { CategoryId } from '../data/seed';

export const MIXED_BUNDLE_BONUS = 20;

export const POINTS_RATE_TABLE: Record<CategoryId, Record<string, number>> = {
  clothes: {
    New: 40,
    Good: 25,
    Used: 10,
  },
  electronics: {
    Working: 120,
    Repairable: 60,
    'Non-working': 30,
  },
  books: {
    New: 20,
    Good: 15,
    Used: 8,
  },
  household: {
    New: 50,
    Good: 30,
    Used: 12,
  },
  other: {
    New: 10,
    Good: 10,
    Used: 10,
  },
};

export interface PointsEstimableItem {
  category: CategoryId;
  condition: string;
  quantity: number;
}

export interface ItemPointsEstimate {
  unitPoints: number;
  totalPoints: number;
}

export function getUnitPoints(category: CategoryId, condition: string): number {
  const categoryRates = POINTS_RATE_TABLE[category];
  if (!categoryRates) return 10;
  if (condition in categoryRates) {
    return categoryRates[condition];
  }
  const values = Object.values(categoryRates);
  return values[0] ?? 10;
}

export function estimatePoints(item: PointsEstimableItem): ItemPointsEstimate {
  const unitPoints = getUnitPoints(item.category, item.condition);
  const safeQty = Math.max(1, Math.floor(item.quantity || 1));
  return {
    unitPoints,
    totalPoints: unitPoints * safeQty,
  };
}

export function calculateBundleBonus(items: PointsEstimableItem[]): number {
  const distinctCategories = new Set(items.map((item) => item.category));
  return distinctCategories.size >= 2 ? MIXED_BUNDLE_BONUS : 0;
}

export interface RequestPointsSummary {
  itemsSubtotal: number;
  bundleBonus: number;
  total: number;
}

export function calculateRequestEstimate(
  items: PointsEstimableItem[]
): RequestPointsSummary {
  const itemsSubtotal = items.reduce(
    (sum, item) => sum + estimatePoints(item).totalPoints,
    0
  );
  const bundleBonus = calculateBundleBonus(items);
  return {
    itemsSubtotal,
    bundleBonus,
    total: itemsSubtotal + bundleBonus,
  };
}

export type LevelName = 'Sprout' | 'Sapling' | 'Canopy';

export interface LevelInfo {
  name: LevelName;
  min: number;
  nextName: LevelName | null;
  nextThreshold: number | null;
  pointsToNext: number;
  progressPercent: number;
}

export function getLevelInfo(balance: number): LevelInfo {
  const safe = Math.max(0, balance);
  if (safe < 200) {
    return {
      name: 'Sprout',
      min: 0,
      nextName: 'Sapling',
      nextThreshold: 200,
      pointsToNext: 200 - safe,
      progressPercent: Math.min(100, Math.round((safe / 200) * 100)),
    };
  }
  if (safe < 500) {
    return {
      name: 'Sapling',
      min: 200,
      nextName: 'Canopy',
      nextThreshold: 500,
      pointsToNext: 500 - safe,
      progressPercent: Math.min(100, Math.round(((safe - 200) / 300) * 100)),
    };
  }
  return {
    name: 'Canopy',
    min: 500,
    nextName: null,
    nextThreshold: null,
    pointsToNext: 0,
    progressPercent: 100,
  };
}
