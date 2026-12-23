import { z } from "zod";
import superjson from "superjson";
import { SubscriptionCategoryArrayValues, SubscriptionStatusArrayValues } from "../../helpers/schema";

export const schema = z.object({
  format: z.enum(["csv", "pdf", "json"]),
  contentTypes: z
    .array(z.enum(["subscriptions", "budget", "insights", "spending_breakdown"]))
    .min(1, "At least one content type is required"),
  filters: z
    .object({
      status: z.array(z.enum(SubscriptionStatusArrayValues)).optional(),
      categories: z.array(z.enum(SubscriptionCategoryArrayValues)).optional(),
    })
    .optional(),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  data: string; // Base64 encoded string
  filename: string;
  mimeType: string;
};

export const exportSubscriptions = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/subscriptions/export`, {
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