import { OutputType } from "./stats_GET.schema";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import superjson from "superjson";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    const result = await db
      .selectFrom("subscriptions")
      .where("userId", "=", user.id)
      .select((eb) => eb.fn.count("id").as("count"))
      .executeTakeFirst();

    const count = result?.count ? Number(result.count) : 0;

    return new Response(
      superjson.stringify({
        subscriptionCount: count,
      } satisfies OutputType)
    );
  } catch (error) {
    return new Response(
      superjson.stringify({
        error: error instanceof Error ? error.message : "Failed to fetch stats",
      }),
      { status: 500 }
    );
  }
}