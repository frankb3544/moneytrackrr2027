import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});

export type OutputType = {
  monthlyBudget: number | null;
  budgetAlertThreshold: number | null;
};

export const getBudget = async (
  body: z.infer<typeof schema> = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/user/budget`, {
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