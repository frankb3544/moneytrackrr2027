import { schema, OutputType } from "./test-sms_POST.schema";
import superjson from 'superjson';
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { planAccess } from "../../helpers/planAccess";

export async function handle(request: Request) {
  try {
    // Authenticate user
    const { user } = await getServerUserSession(request);

    // Enforce plan access for smsReminders feature
    const feature: "smsReminders" = "smsReminders";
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

    // Validate input (though it's empty in this case)
    const text = await request.text();
    const json = text ? superjson.parse(text) : {};
    schema.parse(json);

    if (!user.phoneNumber) {
      return new Response(
        superjson.stringify({ error: "No phone number found for this user. Please add one in settings." }),
        { status: 400 }
      );
    }

    const TELNYX_API_KEY = process.env.TELNYX_API_KEY;
    const TELNYX_PHONE_NUMBER = process.env.TELNYX_PHONE_NUMBER;

    if (!TELNYX_API_KEY || !TELNYX_PHONE_NUMBER) {
      throw new Error("Telnyx configuration is missing on the server.");
    }

    const response = await fetch("https://api.telnyx.com/v2/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${TELNYX_API_KEY}`,
      },
      body: JSON.stringify({
        from: TELNYX_PHONE_NUMBER,
        to: user.phoneNumber,
        text: "This is a test message from Vibe Subscriptions. Your SMS notifications are working! 🎉",
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Telnyx API error:", errorData);
      return new Response(
        superjson.stringify({ error: "Failed to send SMS via Telnyx." }),
        { status: 500 }
      );
    }

    return new Response(
      superjson.stringify({ success: true, message: "Test SMS sent successfully!" } satisfies OutputType)
    );
  } catch (error) {
    console.error("Test SMS endpoint error:", error);
    const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
    return new Response(
      superjson.stringify({ error: errorMessage }),
      { status: 400 }
    );
  }
}