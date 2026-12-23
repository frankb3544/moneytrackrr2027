import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  success: boolean;
  sent: number;
  failed: number;
  message: string;
};

export const postTest = async (
  body: InputType = {},
  init?: RequestInit
): Promise<OutputType> => {
  const result = await fetch(`/_api/notifications/push/test`, {
    method: "POST",
    body: superjson.stringify(body),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    let errorMessage = "Failed to send test push notification";
    try {
      const errorObject = superjson.parse<{ error: string }>(await result.text());
      errorMessage = errorObject.error;
    } catch (e) {}
    throw new Error(errorMessage);
  }

  return superjson.parse<OutputType>(await result.text());
};