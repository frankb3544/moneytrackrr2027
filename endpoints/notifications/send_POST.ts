import { schema, OutputType } from "./send_POST.schema";
import superjson from 'superjson';
import { sendChargeReminders } from "../../helpers/sendChargeReminders";

const CRON_SECRET = process.env.CRON_SECRET;

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const { secretKey } = schema.parse(json);

    if (!CRON_SECRET) {
      throw new Error("Server misconfiguration: CRON_SECRET not set");
    }
    
    if (secretKey !== CRON_SECRET) {
      return new Response(superjson.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    const { notificationsSent } = await sendChargeReminders();

    return new Response(superjson.stringify({ 
      success: true, 
      notificationsSent,
      smsSent: 0,
      message: `Sent ${notificationsSent} push notifications and 0 SMS messages`
    } satisfies OutputType));
  } catch (error) {
    console.error("Notification error:", error);
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), { status: 500 });
  }
}