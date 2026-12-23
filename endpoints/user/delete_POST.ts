import { schema, OutputType } from "./delete_POST.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { clearServerSession } from "../../helpers/getSetServerSession";
import { db } from "../../helpers/db";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    const { user, session } = await getServerUserSession(request);
    
    const json = superjson.parse(await request.text());
    schema.parse(json); // Validate confirmation is "DELETE"

    // Transactional delete to ensure data integrity
    await db.transaction().execute(async (trx) => {
      // 1. Delete push subscriptions
      await trx
        .deleteFrom("pushSubscriptions")
        .where("userId", "=", user.id)
        .execute();

      // 2. Delete subscriptions
      await trx
        .deleteFrom("subscriptions")
        .where("userId", "=", user.id)
        .execute();

      // 3. Delete sessions
      await trx
        .deleteFrom("sessions")
        .where("userId", "=", user.id)
        .execute();

      // 4. Delete user passwords
      await trx
        .deleteFrom("userPasswords")
        .where("userId", "=", user.id)
        .execute();

      // 5. Delete user
      await trx
        .deleteFrom("users")
        .where("id", "=", user.id)
        .execute();
    });

    const response = new Response(
      superjson.stringify({
        success: true,
      } satisfies OutputType)
    );

    // Clear the session cookie
    clearServerSession(response);

    return response;
  } catch (error) {
    console.error("Failed to delete account:", error);
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Failed to delete account",
      }),
      { status: 400 }
    );
  }
}