import { schema, OutputType } from "./forgot-password_POST.schema";
import superjson from "superjson";
import { db } from "../../helpers/db";
import { sendPasswordResetEmail } from "../../helpers/brevoEmails";
import crypto from "crypto";

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const { email } = schema.parse(json);

    // Look up user by email
    const user = await db
      .selectFrom("users")
      .select(["id", "email"])
      .where("email", "=", email)
      .executeTakeFirst();

    // If user is found, generate token and send email
    // If not found, do nothing but still return success to prevent email enumeration
    if (user) {
      const token = crypto.randomUUID();
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour expiry

      await db
        .insertInto("passwordResetTokens")
        .values({
          token,
          userId: user.id,
          expiresAt,
          used: false,
        })
        .execute();

      await sendPasswordResetEmail(user.email, token);
    }

    return new Response(
      superjson.stringify({ success: true } satisfies OutputType)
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