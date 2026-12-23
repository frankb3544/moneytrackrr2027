import { db } from "./db";
// @ts-ignore - this is a Floot provided package
import { sendPushNotifications } from "@floot/push";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  icon?: string;
  /**
   * Caller must supply a UNIQUE tag per notification (e.g. `msg-${messageId}`).
   * Do NOT use a shared constant, otherwise notifications will silently replace each other.
   */
  tag: string;
  data?: Record<string, unknown>;
  showWhenFocused?: boolean;
}

/**
 * Derives the identity from the object (`endpoint` for web, `fcmToken` for native),
 * then upserts into the `pushSubscriptions` table.
 */
export async function savePushSubscription(userId: number, subscription: unknown): Promise<void> {
  if (!subscription || typeof subscription !== "object") {
    throw new Error("Invalid subscription object");
  }

  const subObj = subscription as Record<string, unknown>;
  const endpoint = subObj.endpoint || subObj.fcmToken;
  
  if (!endpoint || typeof endpoint !== "string") {
    throw new Error("Could not derive identity (endpoint or fcmToken) from subscription");
  }

  // We explicitly pass the object straight to the insert/update without JSON.stringify
  // so the DB stores a real JSON object rather than a stringified string.
  await db.insertInto("pushSubscriptions")
    .values({
      userId,
      endpoint,
      subscription: subObj as any, // Bypass strict Kysely JSON typing to insert raw object
      lastSeenAt: new Date(),
    })
    .onConflict((oc) =>
      oc.column("endpoint").doUpdateSet({
        userId,
        subscription: subObj as any,
        lastSeenAt: new Date(),
      })
    )
    .execute();
}

/**
 * Deletes the push subscription by endpoint.
 * When userId is given, it is scoped to that user to prevent unauthorized deletions.
 */
export async function deletePushSubscription(endpoint: string, userId?: number): Promise<void> {
  let query = db.deleteFrom("pushSubscriptions").where("endpoint", "=", endpoint);
  if (userId !== undefined) {
    query = query.where("userId", "=", userId);
  }
  await query.execute();
}

/**
 * Loads stored subscriptions for multiple users and sends a push notification.
 * Deletes any subscriptions that are reported as gone.
 */
export async function sendPushToUsers(userIds: number[], payload: PushPayload) {
  if (userIds.length === 0) {
    return { sent: 0, failed: 0, pruned: 0 };
  }

  const finalPayload = {
    icon: "/_cdn/static/icon-192.png", // Sensible default icon
    ...payload,
  };

  try {
    const subs = await db.selectFrom("pushSubscriptions")
      .where("userId", "in", userIds)
      .select(["endpoint", "subscription"])
      .execute();

    if (subs.length === 0) {
      return { sent: 0, failed: 0, pruned: 0 };
    }

    // Pass the raw objects straight to sendPushNotifications, no JSON.parse needed
    const subscriptions = subs.map((s) => s.subscription);
    
    // sendPushNotifications takes array of subscriptions and a payload object
    const results = await sendPushNotifications(subscriptions as any[], finalPayload);

    let sent = 0;
    let failed = 0;
    let pruned = 0;
    const endpointsToDelete: string[] = [];

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
      if (result.success) {
        sent++;
      } else {
        failed++;
        console.error(
          `Push failed for endpoint ${subs[i].endpoint}: ${result.error}, statusCode: ${result.statusCode}`
        );
        if (result.gone) {
          endpointsToDelete.push(subs[i].endpoint);
          pruned++;
        }
      }
    }

    if (endpointsToDelete.length > 0) {
      await db.deleteFrom("pushSubscriptions")
        .where("endpoint", "in", endpointsToDelete)
        .execute();
    }

    return { sent, failed, pruned };
  } catch (err) {
    console.error("sendPushToUsers failed:", err);
    // Return gracefully so a broken push doesn't crash the calling endpoint or scheduled job.
    return { sent: 0, failed: 0, pruned: 0 };
  }
}

/**
 * Loads stored subscriptions for a single user and sends a push notification.
 */
export async function sendPushToUser(userId: number, payload: PushPayload) {
  return sendPushToUsers([userId], payload);
}