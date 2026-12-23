import { addDays, subDays } from "date-fns";
import { OutputType as DashboardSummaryOutput } from "../endpoints/dashboard/summary_GET.schema";
import { OutputType as SubscriptionsListOutput } from "../endpoints/subscriptions/list_GET.schema";
import { OutputType as BudgetOutput } from "../endpoints/user/budget_GET.schema";
import { OutputType as InsightsOutput } from "../endpoints/subscriptions/insights_GET.schema";
import { Subscriptions, SubscriptionCategory } from "./schema";
import { Selectable } from "kysely";

// Helper to generate consistent dates relative to now
const now = new Date();
const getFutureDate = (days: number) => addDays(now, days);
const getPastDate = (days: number) => subDays(now, days);

// Mock Subscriptions
const demoSubscriptions: Selectable<Subscriptions>[] = [
  {
    id: 101,
    userId: 999,
    name: "Netflix",
    merchantKey: "netflix",
    domain: "netflix.com",
    category: "software", // Mapping 'Entertainment' to closest schema enum 'software' or 'video_editing' based on request, but 'software' is safer generic if not specific
    billingFrequency: "monthly",
    avgMonthlyAmount: "15.99",
    totalYearlyAmount: "191.88",
    status: "active",
    nextExpectedCharge: getFutureDate(3),
    startDate: getPastDate(120),
    createdAt: getPastDate(120),
    updatedAt: getPastDate(120),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 102,
    userId: 999,
    name: "Spotify Premium",
    merchantKey: "spotify",
    domain: "spotify.com",
    category: "video_editing", // Using 'video_editing' as proxy for Entertainment/Media based on available enums or just 'software'
    billingFrequency: "monthly",
    avgMonthlyAmount: "10.99",
    totalYearlyAmount: "131.88",
    status: "active",
    nextExpectedCharge: getFutureDate(7),
    startDate: getPastDate(200),
    createdAt: getPastDate(200),
    updatedAt: getPastDate(200),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 103,
    userId: 999,
    name: "Adobe Creative Cloud",
    merchantKey: "adobe",
    domain: "adobe.com",
    category: "software",
    billingFrequency: "monthly",
    avgMonthlyAmount: "54.99",
    totalYearlyAmount: "659.88",
    status: "active",
    nextExpectedCharge: getFutureDate(12),
    startDate: getPastDate(365),
    createdAt: getPastDate(365),
    updatedAt: getPastDate(365),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 104,
    userId: 999,
    name: "Planet Fitness",
    merchantKey: "planet_fitness",
    domain: "planetfitness.com",
    category: "utilities", // Mapping Health to utilities as per request
    billingFrequency: "monthly",
    avgMonthlyAmount: "24.99",
    totalYearlyAmount: "299.88",
    status: "active",
    nextExpectedCharge: getFutureDate(5),
    startDate: getPastDate(60),
    createdAt: getPastDate(60),
    updatedAt: getPastDate(60),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 105,
    userId: 999,
    name: "iCloud+",
    merchantKey: "apple",
    domain: "apple.com",
    category: "software",
    billingFrequency: "monthly",
    avgMonthlyAmount: "2.99",
    totalYearlyAmount: "35.88",
    status: "active",
    nextExpectedCharge: getFutureDate(20),
    startDate: getPastDate(400),
    createdAt: getPastDate(400),
    updatedAt: getPastDate(400),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 106,
    userId: 999,
    name: "ChatGPT Plus",
    merchantKey: "openai",
    domain: "openai.com",
    category: "ai_software",
    billingFrequency: "monthly",
    avgMonthlyAmount: "20.00",
    totalYearlyAmount: "240.00",
    status: "active",
    nextExpectedCharge: getFutureDate(8),
    startDate: getPastDate(90),
    createdAt: getPastDate(90),
    updatedAt: getPastDate(90),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 107,
    userId: 999,
    name: "Microsoft 365",
    merchantKey: "microsoft",
    domain: "microsoft.com",
    category: "software",
    billingFrequency: "yearly",
    avgMonthlyAmount: "8.33",
    totalYearlyAmount: "99.99",
    status: "active",
    nextExpectedCharge: getFutureDate(45),
    startDate: getPastDate(320),
    createdAt: getPastDate(320),
    updatedAt: getPastDate(320),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 108,
    userId: 999,
    name: "Amazon Prime",
    merchantKey: "amazon",
    domain: "amazon.com",
    category: "shopping",
    billingFrequency: "yearly",
    avgMonthlyAmount: "11.58",
    totalYearlyAmount: "139.00",
    status: "active",
    nextExpectedCharge: getFutureDate(60),
    startDate: getPastDate(305),
    createdAt: getPastDate(305),
    updatedAt: getPastDate(305),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 109,
    userId: 999,
    name: "YouTube Premium",
    merchantKey: "google",
    domain: "youtube.com",
    category: "video_editing", // Mapping Entertainment to video_editing as per request hint or closest match
    billingFrequency: "monthly",
    avgMonthlyAmount: "13.99",
    totalYearlyAmount: "167.88",
    status: "active",
    nextExpectedCharge: getFutureDate(15),
    startDate: getPastDate(150),
    createdAt: getPastDate(150),
    updatedAt: getPastDate(150),
    iconUrl: null,
    notes: null,
    parentSubscriptionId: null,
    cancelledAt: null,
  },
  {
    id: 110,
    userId: 999,
    name: "Notion",
    merchantKey: "notion",
    domain: "notion.so",
    category: "software",
    billingFrequency: "monthly",
    avgMonthlyAmount: "10.00",
    totalYearlyAmount: "120.00",
    status: "paused",
    nextExpectedCharge: getFutureDate(25),
    startDate: getPastDate(180),
    createdAt: getPastDate(180),
    updatedAt: getPastDate(180),
    iconUrl: null,
    notes: "Paused for now",
    parentSubscriptionId: null,
    cancelledAt: null,
  },
];

export const getDemoSubscriptions = (): SubscriptionsListOutput => {
  return {
    subscriptions: demoSubscriptions,
  };
};

export const getDemoDashboardSummary = (): DashboardSummaryOutput => {
  const activeSubs = demoSubscriptions.filter((s) => s.status === "active");
  
  // Calculate totals dynamically to ensure accuracy
  const totalMonthlySpend = activeSubs.reduce(
    (sum, sub) => sum + Number(sub.avgMonthlyAmount || 0),
    0
  );
  
  const totalYearlySpend = activeSubs.reduce(
    (sum, sub) => sum + Number(sub.totalYearlyAmount || 0),
    0
  );

  // Group by category for top categories
  const categoryMap = new Map<string, number>();
  activeSubs.forEach((sub) => {
    if (sub.category) {
      const current = categoryMap.get(sub.category) || 0;
      categoryMap.set(sub.category, current + Number(sub.avgMonthlyAmount || 0));
    }
  });

  const topCategories = Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category: category as SubscriptionCategory,
      amount,
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // Upcoming charges (next 30 days)
  const thirtyDaysLater = getFutureDate(30);
  const upcomingCharges = activeSubs
    .filter(
      (sub) =>
        sub.nextExpectedCharge &&
        sub.nextExpectedCharge >= now &&
        sub.nextExpectedCharge <= thirtyDaysLater
    )
    .sort((a, b) => {
      if (!a.nextExpectedCharge || !b.nextExpectedCharge) return 0;
      return a.nextExpectedCharge.getTime() - b.nextExpectedCharge.getTime();
    });

  return {
    totalMonthlySpend,
    totalYearlySpend,
    subscriptionCount: activeSubs.length,
    topCategories,
    upcomingCharges,
    recentSubscriptions: [...demoSubscriptions].sort(
      (a, b) => (b.updatedAt?.getTime() || 0) - (a.updatedAt?.getTime() || 0)
    ).slice(0, 5),
  };
};

export const getDemoBudget = (): BudgetOutput => {
  return {
    monthlyBudget: 200,
    budgetAlertThreshold: 80,
  };
};

export const getDemoInsights = (): InsightsOutput => {
  const summary = getDemoDashboardSummary();
  
  return {
    overallScore: 72,
    breakdown: {
      budgetAdherence: {
        score: 32,
        maxScore: 40,
        description: `Within budget (${((summary.totalMonthlySpend / 200) * 100).toFixed(0)}% used)`,
      },
      categoryOrganization: {
        score: 20,
        maxScore: 30,
        description: "2 subscriptions need categorization",
      },
      serviceOverlap: {
        score: 20,
        maxScore: 30,
        description: "Multiple software subscriptions detected",
      },
    },
    recommendations: [
      {
        type: "billing",
        priority: "medium",
        title: "Switch to annual billing to save ~$50/yr",
        description: "Netflix and Spotify likely offer annual discounts:",
        potentialSavings: 50,
        actionItems: [
          {
            subscriptionId: 101,
            name: "Netflix",
            amount: 15.99,
            action: "switch to annual billing",
          },
          {
            subscriptionId: 102,
            name: "Spotify Premium",
            amount: 10.99,
            action: "switch to annual billing",
          },
        ],
      },
      {
        type: "overlap",
        priority: "medium",
        title: "Consolidate software services",
        description: "You have multiple software subscriptions. Consider consolidating:",
        potentialSavings: 30,
        actionItems: [
          {
            subscriptionId: 103,
            name: "Adobe Creative Cloud",
            amount: 54.99,
            action: "review usage",
          },
          {
            subscriptionId: 105,
            name: "iCloud+",
            amount: 2.99,
            action: "review usage",
          },
        ],
      },
    ],
    topRecommendation: {
      type: "billing",
      priority: "medium",
      title: "Switch to annual billing to save ~$50/yr",
      description: "Netflix and Spotify likely offer annual discounts:",
      potentialSavings: 50,
      actionItems: [
        {
          subscriptionId: 101,
          name: "Netflix",
          amount: 15.99,
          action: "switch to annual billing",
        },
        {
          subscriptionId: 102,
          name: "Spotify Premium",
          amount: 10.99,
          action: "switch to annual billing",
        },
      ],
    },
    hasBudgetSet: true,
    currentSpending: summary.totalMonthlySpend,
    budgetLimit: 200,
  };
};