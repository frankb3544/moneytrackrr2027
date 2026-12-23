import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Subscriptions, SubscriptionCategory } from "../../helpers/schema";

export const schema = z.object({});

export type DashboardSummary = {
  totalMonthlySpend: number;
  totalYearlySpend: number;
  subscriptionCount: number;
  topCategories: { category: SubscriptionCategory; amount: number }[];
  upcomingCharges: Selectable<Subscriptions>[];
  recentSubscriptions: Selectable<Subscriptions>[];
};

export type OutputType = DashboardSummary;

export const getDashboardSummary = async (
  body: z.infer<typeof schema> = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/dashboard/summary`, {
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