import { schema, OutputType, WelcomeEmailResult } from "./send-welcome_POST.schema";
import { db } from "../../helpers/db";
import { sendWelcomeEmail } from "../../helpers/brevoEmails";
import { getServerUserSession } from "../../helpers/getServerUserSession";

export async function handle(request: Request) {
  try {
    const rawBody = await request.text();
    const json = JSON.parse(rawBody); // Using standard JSON as requested
    const input = schema.parse(json);

    // 1. Authenticate via secretKey if provided
    const hasSecretKey = typeof input.secretKey === "string" && input.secretKey.length > 0;
    
    if (hasSecretKey) {
      if (!process.env.CRON_SECRET) {
        throw new Error("CRON_SECRET environment variable is not set");
      }
      if (input.secretKey !== process.env.CRON_SECRET) {
        return new Response(JSON.stringify({ error: "Unauthorized: Invalid secret key" }), { 
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }
    } else {
      // 2. Authenticate via user session if no secretKey is provided
      try {
        await getServerUserSession(request);
      } catch (error) {
        return new Response(JSON.stringify({ error: "Unauthorized: Invalid session or secret key" }), { 
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    // Fetch users for the given emails
    const users = input.emails.length > 0
      ? await db
          .selectFrom("users")
          .selectAll()
          .where("email", "in", input.emails)
          .execute()
      : [];

    const userMap = new Map(users.map((u) => [u.email, u]));
    const results: WelcomeEmailResult[] = [];

    // Process each email
    for (const email of input.emails) {
      const user = userMap.get(email);
      
      if (!user) {
        console.error(`Send Welcome Email: User not found for email ${email}`);
        results.push({ email, status: "not_found" });
        continue;
      }

      try {
        const sendResult = await sendWelcomeEmail(user.email, user.displayName);
        
        if (sendResult.success) {
          console.log(`Send Welcome Email: Successfully sent to ${email}`);
          results.push({ email, status: "sent" });
        } else {
          console.error(`Send Welcome Email: Failed to send to ${email} - ${sendResult.error}`);
          results.push({ 
            email, 
            status: "failed", 
            error: sendResult.error || "Unknown sending error" 
          });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        console.error(`Send Welcome Email: Exception sending to ${email} - ${errorMessage}`);
        results.push({ email, status: "failed", error: errorMessage });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        results,
      } satisfies OutputType),
      {
        status: 200,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Send Welcome Email endpoint failed:", errorMessage);
    return new Response(JSON.stringify({ error: errorMessage }), { 
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }
}