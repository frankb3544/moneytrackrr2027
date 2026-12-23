import { Selectable } from "kysely";
import { Subscriptions, SubscriptionCategory } from "./schema";
import { format, differenceInMonths, subDays } from "date-fns";

export type BudgetData = {
  monthlyBudget: number | null;
  budgetAlertThreshold: number | null;
};

export type SpendingCategory = {
  category: SubscriptionCategory | "uncategorized";
  amount: number;
  count: number;
};

export type InsightData = {
  totalMonthly: number;
  totalYearly: number;
  activeCount: number;
  pausedCount: number;
  cancelledCount: number;
  budgetUsagePercent: number | null;
  averageCostPerSubscription: number | null;
  projectedAnnualSpend: number;
  topFiveExpensive: Array<{ name: string; monthlyAmount: number }>;
  recentlyAdded: Array<{ name: string; createdAt: Date }>;
  recentlyCancelled: Array<{ name: string; cancelledAt: Date }>;
};

export type PriceHistoryEntry = {
  amount: number;
  recordedAt: Date;
};

export type PriceHistoryMap = Map<number, PriceHistoryEntry[]>;

export type UserMeta = {
  displayName: string;
  email: string;
};

export type ExportMeta = {
  exportVersion: "2.0";
  exportedBy: UserMeta;
  exportedAt: string;
  totalRecords: number;
};

export function calcSubscriptionAgeMonths(sub: Selectable<Subscriptions>): number | null {
  if (!sub.startDate) return null;
  return differenceInMonths(new Date(), new Date(sub.startDate));
}

export function buildSpendingBreakdown(subscriptions: Selectable<Subscriptions>[]): SpendingCategory[] {
  const map = new Map<string, { amount: number; count: number }>();
  for (const sub of subscriptions) {
    if (sub.status !== "active") continue;
    const key = sub.category ?? "uncategorized";
    const existing = map.get(key) ?? { amount: 0, count: 0 };
    map.set(key, {
      amount: existing.amount + Number(sub.avgMonthlyAmount || 0),
      count: existing.count + 1,
    });
  }
  return Array.from(map.entries())
    .map(([category, data]) => ({
      category: category as SubscriptionCategory | "uncategorized",
      amount: data.amount,
      count: data.count,
    }))
    .sort((a, b) => b.amount - a.amount);
}

export function buildInsightData(
  subscriptions: Selectable<Subscriptions>[],
  budget: BudgetData | null
): InsightData {
  const thirtyDaysAgo = subDays(new Date(), 30);

  const activeCount = subscriptions.filter((s) => s.status === "active").length;
  const pausedCount = subscriptions.filter((s) => s.status === "paused").length;
  const cancelledCount = subscriptions.filter((s) => s.status === "cancelled").length;

  const activeSubs = subscriptions.filter((s) => s.status === "active");

  const totalMonthly = activeSubs.reduce((sum, s) => sum + Number(s.avgMonthlyAmount || 0), 0);
  const totalYearly = activeSubs.reduce((sum, s) => sum + Number(s.totalYearlyAmount || 0), 0);

  const projectedAnnualSpend = activeSubs.reduce(
    (sum, s) => sum + Number(s.totalYearlyAmount || 0),
    0
  );

  const averageCostPerSubscription =
    activeCount > 0 ? totalMonthly / activeCount : null;

  const budgetUsagePercent =
    budget?.monthlyBudget && budget.monthlyBudget > 0
      ? (totalMonthly / budget.monthlyBudget) * 100
      : null;

  const topFiveExpensive = activeSubs
    .slice()
    .sort((a, b) => Number(b.avgMonthlyAmount || 0) - Number(a.avgMonthlyAmount || 0))
    .slice(0, 5)
    .map((s) => ({ name: s.name, monthlyAmount: Number(s.avgMonthlyAmount || 0) }));

  const recentlyAdded = subscriptions
    .filter((s) => s.createdAt && new Date(s.createdAt) >= thirtyDaysAgo)
    .map((s) => ({ name: s.name, createdAt: new Date(s.createdAt!) }));

  const recentlyCancelled = subscriptions
    .filter(
      (s) => s.status === "cancelled" && s.cancelledAt && new Date(s.cancelledAt) >= thirtyDaysAgo
    )
    .map((s) => ({ name: s.name, cancelledAt: new Date(s.cancelledAt!) }));

  return {
    totalMonthly,
    totalYearly,
    activeCount,
    pausedCount,
    cancelledCount,
    budgetUsagePercent,
    averageCostPerSubscription,
    projectedAnnualSpend,
    topFiveExpensive,
    recentlyAdded,
    recentlyCancelled,
  };
}

export function buildCsvInsightSection(insight: InsightData): string[] {
  const lines: string[] = [];
  lines.push("");
  lines.push('"Insights Summary"');
  lines.push(`"Total Monthly Spend","$${insight.totalMonthly.toFixed(2)}"`);
  lines.push(`"Total Yearly Spend","$${insight.totalYearly.toFixed(2)}"`);
  lines.push(`"Active Subscriptions","${insight.activeCount}"`);
  lines.push(`"Paused Subscriptions","${insight.pausedCount}"`);
  lines.push(`"Cancelled Subscriptions","${insight.cancelledCount}"`);
  lines.push(
    `"Average Cost Per Active Subscription","${insight.averageCostPerSubscription !== null ? `$${insight.averageCostPerSubscription.toFixed(2)}` : "N/A"}"`
  );
  lines.push(`"Projected Annual Spend","$${insight.projectedAnnualSpend.toFixed(2)}"`);
  if (insight.budgetUsagePercent !== null) {
    lines.push(`"Budget Usage","${insight.budgetUsagePercent.toFixed(1)}%"`);
  }

  if (insight.topFiveExpensive.length > 0) {
    lines.push("");
    lines.push('"Top 5 Most Expensive Subscriptions"');
    lines.push('"Name","Monthly Amount"');
    for (const item of insight.topFiveExpensive) {
      lines.push(`"${item.name}","$${item.monthlyAmount.toFixed(2)}"`);
    }
  }

  if (insight.recentlyAdded.length > 0) {
    lines.push("");
    lines.push('"Recently Added (last 30 days)"');
    lines.push('"Name","Added Date"');
    for (const item of insight.recentlyAdded) {
      lines.push(`"${item.name}","${format(item.createdAt, "yyyy-MM-dd")}"`);
    }
  }

  if (insight.recentlyCancelled.length > 0) {
    lines.push("");
    lines.push('"Recently Cancelled (last 30 days)"');
    lines.push('"Name","Cancelled Date"');
    for (const item of insight.recentlyCancelled) {
      lines.push(`"${item.name}","${format(item.cancelledAt, "yyyy-MM-dd")}"`);
    }
  }

  return lines;
}