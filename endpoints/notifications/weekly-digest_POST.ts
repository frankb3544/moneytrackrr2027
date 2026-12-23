import { schema, OutputType } from "./weekly-digest_POST.schema";
import superjson from 'superjson';
import { sendWeeklyDigest } from "../../helpers/sendWeeklyDigest";

const CRON_SECRET = process.env.CRON_SECRET;

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const input = schema.parse(json);

    if (!CRON_SECRET) {
      throw new Error("Server misconfiguration: CRON_SECRET not set");
    }

    if (input.secretKey !== CRON_SECRET) {
      return new Response(superjson.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const { emailsSent, pushesSent, usersNotified } = await sendWeeklyDigest(input.weekStartDate);

    return new Response(
      superjson.stringify({
        success: true,
        emailsSent,
        smsSent: 0,
        pushesSent,
        usersNotified,
        message: `Sent ${emailsSent} emails, ${pushesSent} push notifications and 0 SMS messages`
      } satisfies OutputType)
    );
  } catch (error) {
    console.error("Weekly digest error:", error);
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Unknown error"
      }),
      { status: 500 }
    );
  }
}