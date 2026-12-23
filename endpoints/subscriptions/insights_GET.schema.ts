import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});

export type HealthScoreBreakdown = {
  budgetAdherence: {
    score: number;
    maxScore: 40;
    description: string;
  };
  categoryOrganization: {
    score: number;
    maxScore: 30;
    description: string;
  };
  serviceOverlap: {
    score: number;
    maxScore: 30;
    description: string;
  };
};

export type Recommendation = {
  type: "budget" | "billing" | "overlap" | "category";
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  potentialSavings: number;
  actionItems: Array<{
    subscriptionId: number;
    name: string;
    amount: number;
    action: string;
  }>;
};

export type OutputType = {
  overallScore: number;
  breakdown: HealthScoreBreakdown;
  recommendations: Recommendation[];
  topRecommendation: Recommendation | null;
  hasBudgetSet: boolean;
  currentSpending: number;
  budgetLimit: number | null;
};

export const getInsights = async (
  body: z.infer<typeof schema> = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/subscriptions/insights`, {
    method: "GET",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!result.ok) {
    const errorObject = superjson.parse<{ error: string }>(await result.text());
    throw new Error(errorObject.error);
  }
  return superjson.parse<OutputType>(await result.text());
};