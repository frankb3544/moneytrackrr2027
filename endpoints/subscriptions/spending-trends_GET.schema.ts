import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});

export type TrendDataPoint = {
  month: string; // YYYY-MM
  amount: number;
};

export type OutputType = {
  trends: TrendDataPoint[];
};

export const getSpendingTrends = async (
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/subscriptions/spending-trends`, {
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