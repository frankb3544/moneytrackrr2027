import { z } from "zod";

export const schema = z.object({
  secretKey: z.string().optional(),
  emails: z.array(z.string().email()),
});

export type InputType = z.infer<typeof schema>;

export type WelcomeEmailResult = {
  email: string;
  status: "sent" | "not_found" | "failed";
  error?: string;
};

export type OutputType = {
  success: boolean;
  results: WelcomeEmailResult[];
};

export const postSendWelcome = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/notifications/send-welcome`, {
    method: "POST",
    body: JSON.stringify(validatedInput), // using standard JSON as requested
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  
  if (!result.ok) {
    let errorMessage = "Request failed";
    try {
      const errorObject = await result.json();
      if (errorObject.error) errorMessage = errorObject.error;
    } catch (e) {
      errorMessage = await result.text();
    }
    throw new Error(errorMessage);
  }
  
  return result.json();
};