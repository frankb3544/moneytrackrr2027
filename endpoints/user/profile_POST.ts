import { schema, OutputType } from "./profile_POST.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    
    const json = superjson.parse(await request.text());
    const { displayName, avatarUrl, phoneNumber, smsNotificationsEnabled, emailNotificationsEnabled, hasCompletedOnboarding } = schema.parse(json);

    const updatedUser = await db
      .updateTable("users")
      .set({
        displayName,
        avatarUrl: avatarUrl || null,
        ...(phoneNumber !== undefined && { phoneNumber: phoneNumber || null }),
        ...(smsNotificationsEnabled !== undefined && { smsNotificationsEnabled }),
        ...(emailNotificationsEnabled !== undefined && { emailNotificationsEnabled }),
        ...(hasCompletedOnboarding !== undefined && { hasCompletedOnboarding }),
        updatedAt: new Date(),
      })
      .where("id", "=", user.id)
      .returning(["id", "email", "displayName", "avatarUrl", "phoneNumber", "smsNotificationsEnabled", "emailNotificationsEnabled", "role", "plan", "createdAt"])
      .executeTakeFirstOrThrow();

        return new Response(
      superjson.stringify({
        user: {
          ...updatedUser,
          smsNotificationsEnabled: updatedUser.smsNotificationsEnabled ?? false,
          emailNotificationsEnabled: updatedUser.emailNotificationsEnabled ?? false,
        },
      } satisfies OutputType)
    );
  } catch (error) {
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Failed to update profile",
      }),
      { status: 400 }
    );
  }
}