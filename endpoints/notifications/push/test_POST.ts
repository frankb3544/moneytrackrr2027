import { schema, OutputType } from "./test_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../../helpers/getServerUserSession";
import { sendPushToUser } from "../../../helpers/pushSubscriptions";
import { NotAuthenticatedError } from "../../../helpers/getSetServerSession";
import { db } from "../../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    
    const text = await request.text();
    const json = text ? superjson.parse(text) : {};
    schema.parse(json);

    // Check if the user has any push subscriptions first
    const subsCount = await db
      .selectFrom("pushSubscriptions")
      .select((eb) => eb.fn.count<number>("id").as("count"))
      .where("userId", "=", user.id)
      .executeTakeFirst();
      
    if (!subsCount || Number(subsCount.count) === 0) {
      return new Response(
        superjson.stringify({
          success: false,
          sent: 0,
          failed: 0,
          message: "No active push subscriptions found. Please enable notifications on this device first.",
        } satisfies OutputType)
      );
    }

    const { sent, failed, pruned } = await sendPushToUser(user.id, {
      title: "Test Notification",
      body: "Push notifications are working! MoneyTrackrr will alert you before charges hit.",
      url: "/dashboard",
      tag: `test-push-${Date.now()}`,
    });

    return new Response(
      superjson.stringify({
        success: sent > 0,
        sent,
        failed,
        message: sent > 0 
          ? "Test push notification sent successfully!" 
          : "Failed to send test push notification. Check browser permissions.",
      } satisfies OutputType)
    );
  } catch (error) {
    if (error instanceof NotAuthenticatedError) {
      return new Response(superjson.stringify({ error: "Unauthorized" }), {
        status: 401,
      });
    }
    
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 400 }
    );
  }
}