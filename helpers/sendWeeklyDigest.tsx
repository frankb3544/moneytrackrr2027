import { db } from "./db";
import { format, parseISO, addDays, startOfDay } from "date-fns";
import { sendEmail } from "./brevoEmails";
import { sendPushToUser } from "./pushSubscriptions";

/**
 * Calculates upcoming subscription charges for the next 7 days and sends a consolidated summary
 * via HTML Email (if opted in) and Push Notification.
 */
export async function sendWeeklyDigest(weekStartDate?: string) {
  const now = new Date();
  let rangeStart: Date;

  if (weekStartDate) {
    rangeStart = startOfDay(parseISO(weekStartDate));
  } else {
    rangeStart = startOfDay(now);
  }

  const rangeEnd = addDays(rangeStart, 6);
  rangeEnd.setHours(23, 59, 59, 999);

  const subscriptionsDue = await db
    .selectFrom("subscriptions")
    .innerJoin("users", "subscriptions.userId", "users.id")
    .select([
      "subscriptions.id",
      "subscriptions.name",
      "subscriptions.avgMonthlyAmount",
      "subscriptions.nextExpectedCharge",
      "subscriptions.userId",
      "users.displayName",
      "users.email",
      "users.emailNotificationsEnabled"
    ])
    .where("subscriptions.status", "=", "active")
    .where("subscriptions.nextExpectedCharge", ">=", rangeStart)
    .where("subscriptions.nextExpectedCharge", "<=", rangeEnd)
    .execute();

  if (subscriptionsDue.length === 0) {
    return { emailsSent: 0, pushesSent: 0, usersNotified: [] as string[] };
  }

  const userSubscriptions = new Map<number, typeof subscriptionsDue>();
  for (const sub of subscriptionsDue) {
    const existing = userSubscriptions.get(sub.userId) || [];
    existing.push(sub);
    userSubscriptions.set(sub.userId, existing);
  }

  let sentEmailCount = 0;
  let pushesSentCount = 0;
  const usersNotified: string[] = [];
  const rangeStartStr = format(rangeStart, "yyyy-MM-dd");

  for (const [userId, subs] of userSubscriptions.entries()) {
    try {
      const userInfo = subs[0];
      const totalAmount = subs.reduce((sum, s) => sum + Number(s.avgMonthlyAmount || 0), 0);
      
      subs.sort((a, b) => {
        const dateA = a.nextExpectedCharge ? new Date(a.nextExpectedCharge).getTime() : 0;
        const dateB = b.nextExpectedCharge ? new Date(b.nextExpectedCharge).getTime() : 0;
        return dateA - dateB;
      });

      const dateRangeStr = `${format(rangeStart, "MMM d")} - ${format(rangeEnd, "MMM d")}`;
      let userNotified = false;

      // 1. Email Notification
      if (userInfo.emailNotificationsEnabled && userInfo.email) {
        const subject = `Your Weekly Subscription Summary - ${dateRangeStr}`;
        
        const listItems = subs.map(sub => {
          const date = sub.nextExpectedCharge ? format(new Date(sub.nextExpectedCharge), "EEE, MMM d") : "Unknown";
          const amount = Number(sub.avgMonthlyAmount || 0).toFixed(2);
          return `
            <div style="padding: 8px 0; border-bottom: 1px solid #eee;">
              <strong>${sub.name}</strong> - $${amount}<br/>
              <span style="color: #666; font-size: 12px;">Due: ${date}</span>
            </div>
          `;
        }).join("");

        const htmlContent = `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Weekly Subscription Digest</h2>
            <p>Hi ${userInfo.displayName},</p>
            <p>Here are your upcoming charges for <strong>${dateRangeStr}</strong>:</p>
            
            <div style="margin: 20px 0;">
              ${listItems}
            </div>
            
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px; margin-top: 20px;">
              <strong>Total for this period: $${totalAmount.toFixed(2)}</strong>
            </div>
            
            <p style="margin-top: 30px; font-size: 12px; color: #888;">
              <a href="https://moneytrackrr.floot.app/dashboard">View Dashboard</a>
            </p>
          </div>
        `;

        const emailResult = await sendEmail({
          toEmail: userInfo.email,
          toName: userInfo.displayName,
          subject,
          htmlContent,
        });

        if (emailResult.success) {
          sentEmailCount++;
          userNotified = true;
        } else {
          console.error(`Error sending email to user ${userId}:`, emailResult.error);
        }
      }

      // 2. Push Notification
      const count = subs.length;
      const pushResult = await sendPushToUser(userId, {
        title: "Weekly Subscription Digest",
        body: `You have ${count} charge${count > 1 ? 's' : ''} totaling $${totalAmount.toFixed(2)} coming up this week.`,
        url: "/dashboard",
        tag: `digest-${userId}-${rangeStartStr}`
      });

      if (pushResult.sent > 0) {
        pushesSentCount += pushResult.sent;
        userNotified = true;
      }

      if (userNotified) {
        usersNotified.push(userInfo.email);
      }
    } catch (err) {
      console.error(`Exception processing weekly digest for user ${userId}:`, err);
    }
  }

  return { emailsSent: sentEmailCount, pushesSent: pushesSentCount, usersNotified };
}