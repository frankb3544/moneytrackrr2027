import { schema, OutputType } from "./price-history_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const { subscriptionId, amount } = schema.parse(json);

    // Verify ownership
    const subscription = await db
      .selectFrom("subscriptions")
      .select("id")
      .where("id", "=", subscriptionId)
      .where("userId", "=", user.id)
      .executeTakeFirst();

    if (!subscription) {
      return new Response(
        superjson.stringify({ error: "Subscription not found" }),
        { status: 404 }
      );
    }

    // Check last recorded price
    const lastPrice = await db
      .selectFrom("subscriptionPriceHistory")
      .select("amount")
      .where("subscriptionId", "=", subscriptionId)
      .orderBy("recordedAt", "desc")
      .limit(1)
      .executeTakeFirst();

    // Only record if price is different or no history exists
    if (!lastPrice || Number(lastPrice.amount) !== amount) {
      await db
        .insertInto("subscriptionPriceHistory")
        .values({
          subscriptionId,
          amount: String(amount),
          recordedAt: new Date(),
        })
        .execute();
    }

    return new Response(
      superjson.stringify({ success: true } satisfies OutputType)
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