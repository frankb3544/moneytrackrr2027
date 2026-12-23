import { OutputType } from "./spending-trends_GET.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import { startOfMonth, endOfMonth, subMonths, format } from "date-fns";
import { planAccess } from "../../helpers/planAccess";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    // Enforce plan access for spendingTrends feature
    const feature: "spendingTrends" = "spendingTrends";
    if (!planAccess.hasFeature(user.plan, feature)) {
      console.error(`Plan access denied: user ${user.id} on ${user.plan} plan requires ${planAccess.requiredPlanFor(feature)} for ${feature}.`);
      return new Response(
        superjson.stringify({
          error: planAccess.PLAN_ERROR_CODE,
          message: planAccess.planUpgradeMessage(feature),
          requiredPlan: planAccess.requiredPlanFor(feature),
          feature,
        }),
        { status: 403 }
      );
    }

    // Fetch all user subscriptions for calculations
    const subscriptions = await db
      .selectFrom("subscriptions")
      .select([
        "avgMonthlyAmount",
        "startDate",
        "createdAt",
        "cancelledAt",
        "status",
      ])
      .where("userId", "=", user.id)
      .execute();

    const trends: OutputType["trends"] = [];
    const now = new Date();

    // Iterate backwards from 11 months ago to current month
    for (let i = 11; i >= 0; i--) {
      const targetMonth = subMonths(now, i);
      const monthStart = startOfMonth(targetMonth);
      const monthEnd = endOfMonth(targetMonth);

      let monthlyTotal = 0;

      for (const sub of subscriptions) {
        // Ensure amount is parsed accurately since numeric field could be stringified
        const amount = Number(sub.avgMonthlyAmount) || 0;
        if (amount === 0) continue;

        // Start Date fallbacks to createdAt or a long-past time if neither exists
        const subStart = sub.startDate || sub.createdAt || new Date(0);
        const subEnd = sub.cancelledAt; // null if still active

        // Active check:
        // Started before or during this month AND
        // Has not been cancelled before this month started
        const startedBeforeMonthEnd = subStart <= monthEnd;
        const cancelledBeforeMonthStart = subEnd ? subEnd < monthStart : false;

        if (startedBeforeMonthEnd && !cancelledBeforeMonthStart) {
          monthlyTotal += amount;
        }
      }

      trends.push({
        month: format(targetMonth, "yyyy-MM"),
        amount: monthlyTotal,
      });
    }

    return new Response(
      superjson.stringify({ trends } satisfies OutputType)
    );
  } catch (error) {
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Unknown error occurred",
      }),
      { status: 400 }
    );
  }
}