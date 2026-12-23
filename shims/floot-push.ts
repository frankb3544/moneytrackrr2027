// Stand-in for Floot's hosted "@floot/push" package, which only exists on Floot.
// It reports every send as failed (and never "gone", so stored subscriptions are
// kept). To turn push on, send with a library such as web-push and your own
// VAPID keys, and provide the service worker used in helpers/pushClient.tsx.
export async function sendPushNotifications(
  subscriptions: unknown[],
  _payload: unknown,
): Promise<{ success: boolean; gone: boolean; statusCode?: number; error?: string }[]> {
  return subscriptions.map(() => ({
    success: false,
    gone: false,
    error: "Push is not configured outside Floot (see shims/floot-push.ts)",
  }));
}
