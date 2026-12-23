import { z } from "zod";
import superjson from 'superjson';

export const schema = z.object({});

export type InputType = z.infer<typeof schema>;

export type OutputType = {
  success: boolean;
  message: string;
};

export const postTestEmail = async (body: InputType = {}, init?: RequestInit): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/notifications/test-email`, {
    method: "POST",
    body: superjson.stringify(validatedInput),
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!result.ok) {
    const text = await result.text();
    let errorMessage = "Failed to send test email";
    try {
      const errorObject = superjson.parse<{ error: string }>(text);
      errorMessage = errorObject.error;
    } catch (e) {
      // Fallback if not superjson
    }
    throw new Error(errorMessage);
  }

  return superjson.parse<OutputType>(await result.text());
};