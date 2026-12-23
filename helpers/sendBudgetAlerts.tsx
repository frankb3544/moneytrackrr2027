import { db } from "./db";
import { sendPushToUser } from "./pushSubscriptions";
import { format, isSameMonth } from "date-fns";

/**
 * Checks all users with a monthly budget setup.
 * Sums their active subscription costs and sends an alert if the threshold is met or exceeded.
 * Only sends one alert per calendar month.
 */
export async function sendBudgetAlerts() {
  const now = new Date();
  
  const usersWithBudget = await db
    .selectFrom("users")
    .select([
      "id",
      "monthlyBudget",
      "budgetAlertThreshold",
      "lastBudgetAlertSentAt"
    ])
    .where("monthlyBudget", "is not", null)
    .execute();

  let alertsSent = 0;
  const currentMonthStr = format(now, "yyyy-MM");

  for (const user of usersWithBudget) {
    try {
      const budget = Number(user.monthlyBudget);
      if (isNaN(budget) || budget <= 0) continue;

      if (user.lastBudgetAlertSentAt && isSameMonth(now, new Date(user.lastBudgetAlertSentAt))) {
        continue;
      }

      const threshold = user.budgetAlertThreshold ?? 80;

      const subStats = await db
        .selectFrom("subscriptions")
        .select([
          db.fn.sum("avgMonthlyAmount").as("monthlyTotal"),
        ])
        .where("userId", "=", user.id)
        .where("status", "=", "active")
        .executeTakeFirst();
      
      const totalSpend = Number(subStats?.monthlyTotal || 0);
      const percentUsed = (totalSpend / budget) * 100;

      if (percentUsed >= threshold) {
        const isOver = percentUsed > 100;
        const title = isOver ? "Over Budget Alert" : "Approaching Budget Limit";
        const body = isOver 
          ? `Your active subscriptions total $${totalSpend.toFixed(2)}, which exceeds your monthly budget of $${budget.toFixed(2)}.`
          : `Your active subscriptions total $${totalSpend.toFixed(2)}, which is ${Math.round(percentUsed)}% of your monthly budget of $${budget.toFixed(2)}.`;

        const pushResult = await sendPushToUser(user.id, {
          title,
          body,
          url: "/dashboard",
          tag: `budget-${user.id}-${currentMonthStr}`
        });

        if (pushResult.sent > 0) {
          alertsSent += pushResult.sent;
          
          await db
            .updateTable("users")
            .set({ lastBudgetAlertSentAt: now })
            .where("id", "=", user.id)
            .execute();
        }
      }
    } catch (err) {
      console.error(`Failed to process budget alert for user ${user.id}:`, err);
    }
  }

  return { alertsSent };
}