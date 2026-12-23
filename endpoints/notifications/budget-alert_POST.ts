import { schema, OutputType } from "./budget-alert_POST.schema";
import superjson from 'superjson';
import { sendBudgetAlerts } from "../../helpers/sendBudgetAlerts";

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

    const { alertsSent } = await sendBudgetAlerts();

    return new Response(superjson.stringify({ 
      success: true, 
      alertsSent,
      message: `Sent ${alertsSent} budget alerts`
    } satisfies OutputType));
  } catch (error) {
    console.error("Budget alert error:", error);
    return new Response(superjson.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), { status: 500 });
  }
}