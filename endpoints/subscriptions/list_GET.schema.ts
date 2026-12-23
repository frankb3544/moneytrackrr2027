import { z } from "zod";
import superjson from "superjson";
import { Selectable } from "kysely";
import { Subscriptions } from "../../helpers/schema";

export const schema = z.object({});

export type SubscriptionItem = Selectable<Subscriptions>;

export type OutputType = {
  subscriptions: SubscriptionItem[];
};

export const getSubscriptions = async (
  body: z.infer<typeof schema> = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/subscriptions/list`, {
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