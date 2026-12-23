import { schema, OutputType } from "./reset-password_POST.schema";
import superjson from "superjson";
import { db } from "../../helpers/db";
import { generatePasswordHash } from "../../helpers/generatePasswordHash";

export async function handle(request: Request) {
  try {
    const json = superjson.parse(await request.text());
    const { token, newPassword } = schema.parse(json);

    // Validate token exists
    const resetToken = await db
      .selectFrom("passwordResetTokens")
      .selectAll()
      .where("token", "=", token)
      .executeTakeFirst();

    if (!resetToken) {
      return new Response(
        superjson.stringify({ error: "Invalid reset token." }),
        { status: 400 }
      );
    }

    if (resetToken.used) {
      return new Response(
        superjson.stringify({ error: "Reset token has already been used." }),
        { status: 400 }
      );
    }

    if (resetToken.expiresAt < new Date()) {
      return new Response(
        superjson.stringify({ error: "Reset token has expired." }),
        { status: 400 }
      );
    }

    // Hash the new password
    const passwordHash = await generatePasswordHash(newPassword);

    // Transaction to update password and mark token as used
    await db.transaction().execute(async (trx) => {
      // Check if user has an existing password entry
      const existingPasswordEntry = await trx
        .selectFrom("userPasswords")
        .select("id")
        .where("userId", "=", resetToken.userId)
        .executeTakeFirst();

      if (existingPasswordEntry) {
        await trx
          .updateTable("userPasswords")
          .set({ passwordHash })
          .where("userId", "=", resetToken.userId)
          .execute();
      } else {
        await trx
          .insertInto("userPasswords")
          .values({
            userId: resetToken.userId,
            passwordHash,
          })
          .execute();
      }

      await trx
        .updateTable("passwordResetTokens")
        .set({ used: true })
        .where("id", "=", resetToken.id)
        .execute();
    });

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