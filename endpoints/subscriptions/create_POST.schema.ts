import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Subscriptions, SubscriptionCategoryArrayValues, BillingFrequencyArrayValues, SubscriptionStatusArrayValues } from "../../helpers/schema";

export const schema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.enum(SubscriptionCategoryArrayValues).optional(),
  billingFrequency: z.enum(BillingFrequencyArrayValues),
  merchantKey: z.string().optional(),
  avgMonthlyAmount: z.number().min(0, "Amount must be positive"),
  notes: z.string().optional(),
  status: z.enum(SubscriptionStatusArrayValues).optional().default('active'),
  startDate: z.string().datetime().or(z.string()).optional(),
  iconUrl: z.string().url().optional().or(z.literal("")),
  domain: z.string().optional(),
  nextExpectedCharge: z.string().datetime().or(z.string()).optional(),
  parentSubscriptionId: z.number().optional(),
  cancelledAt: z.string().datetime().or(z.string()).optional().nullable(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  subscription: Selectable<Subscriptions>;
};

export const createSubscription = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/subscriptions/create`, {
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