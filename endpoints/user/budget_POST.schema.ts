import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  monthlyBudget: z.number().nullable(),
  budgetAlertThreshold: z.number().min(1).max(100).nullable(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  monthlyBudget: number | null;
  budgetAlertThreshold: number | null;
};

export const updateBudget = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/user/budget`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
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