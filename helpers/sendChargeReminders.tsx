import { db } from "./db";
import { sendPushToUser } from "./pushSubscriptions";
import { format, addHours } from "date-fns";

/**
 * Queries active subscriptions due between 24 and 48 hours from now.
 * Consolidates them by user and sends a single push notification reminder per user.
 */
export async function sendChargeReminders() {
  const now = new Date();
  const startWindow = addHours(now, 24);
  const endWindow = addHours(now, 48);

  const subscriptionsDue = await db
    .selectFrom("subscriptions")
    .innerJoin("users", "subscriptions.userId", "users.id")
    .select([
      "subscriptions.id",
      "subscriptions.name",
      "subscriptions.avgMonthlyAmount",
      "subscriptions.userId",
    ])
    .where("subscriptions.status", "=", "active")
    .where("subscriptions.nextExpectedCharge", ">=", startWindow)
    .where("subscriptions.nextExpectedCharge", "<=", endWindow)
    .execute();

  const userSubscriptions = new Map<number, typeof subscriptionsDue>();
  for (const sub of subscriptionsDue) {
    const existing = userSubscriptions.get(sub.userId) || [];
    existing.push(sub);
    userSubscriptions.set(sub.userId, existing);
  }

  let notificationsSent = 0;
  let pruned = 0;
  const usersNotified: number[] = [];

  const todayStr = format(now, "yyyy-MM-dd");

  for (const [userId, subs] of userSubscriptions.entries()) {
    try {
      const totalAmount = subs.reduce((sum, s) => sum + Number(s.avgMonthlyAmount || 0), 0);
      const subNames = subs.map(s => s.name).join(", ");
      const count = subs.length;
      
      const pushHeading = `Upcoming Charges Alert`;
      const pushContent = `You have ${count} subscription${count > 1 ? 's' : ''} totaling $${totalAmount.toFixed(2)} due soon: ${subNames}`;
      
      const pushResult = await sendPushToUser(userId, {
        title: pushHeading,
        body: pushContent,
        url: "/dashboard",
        tag: `charges-${userId}-${todayStr}`
      });
      
      if (pushResult.sent > 0) {
        notificationsSent += pushResult.sent;
        usersNotified.push(userId);
      }
      pruned += pushResult.pruned;
    } catch (err) {
      console.error(`Failed to send charge reminder to user ${userId}:`, err);
    }
  }

  return { notificationsSent, usersNotified: usersNotified.length, pruned };
}