import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  data: z.string().min(1, "Import data cannot be empty"),
});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  imported: number;
  skipped: number;
};

export const postImportSubscriptions = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/subscriptions/import`, {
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