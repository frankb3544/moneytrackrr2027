import { schema, OutputType } from "./delete_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const input = schema.parse(json);

    const result = await db
      .deleteFrom("subscriptions")
      .where("id", "=", input.id)
      .where("userId", "=", user.id)
      .returning("id")
      .executeTakeFirst();

    if (!result) {
      return new Response(
        superjson.stringify({ error: "Subscription not found or access denied" }),
        { status: 404 }
      );
    }

    return new Response(
      superjson.stringify({ success: true, id: result.id } satisfies OutputType)
    );
  } catch (error) {
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      { status: 400 }
    );
  }
}