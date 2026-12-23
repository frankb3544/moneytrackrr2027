import { z } from "zod";
import superjson from "superjson";

export const schema = z.object({
  secretKey: z.string().min(1, "Secret key is required"),
  weekStartDate: z.string().optional(), // ISO date string - defaults to today
});

export type InputType = z.infer<typeof schema>;

 export type OutputType = {
   success: boolean;
   emailsSent: number;
  pushesSent: number;
   smsSent: number;
   usersNotified: string[]; // List of emails/identifiers of users who were notified
   message: string;
 };

export const sendWeeklyDigest = async (
  body: InputType,
  init?: RequestInit
): Promise<OutputType> => {
  const validatedInput = schema.parse(body);
  const result = await fetch(`/_api/notifications/weekly-digest`, {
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