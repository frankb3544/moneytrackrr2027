import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Subscriptions, SubscriptionCategoryArrayValues, BillingFrequencyArrayValues, SubscriptionStatusArrayValues } from "../../helpers/schema";

export const schema = z.object({
  id: z.number(),
  name: z.string().optional(),
  category: z.enum(SubscriptionCategoryArrayValues).optional(),
  billingFrequency: z.enum(BillingFrequencyArrayValues).optional(),
  status: z.enum(SubscriptionStatusArrayValues).optional(),
  avgMonthlyAmount: z.number().min(0).optional(),
  notes: z.string().optional(),
  startDate: z.string().datetime().or(z.string()).optional(),
  iconUrl: z.string().url().optional().or(z.literal("")),
  domain: z.string().optional(),
  nextExpectedCharge: z.string().datetime().or(z.string()).optional(),
  cancelledAt: z.string().datetime().or(z.string()).optional().nullable(),
  parentSubscriptionId: z.number().optional().nullable(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  subscription: Selectable<Subscriptions>;
};

export const updateSubscription = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/subscriptions/update`, {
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