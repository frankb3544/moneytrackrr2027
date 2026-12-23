import { schema, OutputType } from "./create_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import { planAccess } from "../../helpers/planAccess";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const input = schema.parse(json);

    // Enforce plan tier limit for subscriptions
    const subscriptionLimit = planAccess.getSubscriptionLimit(user.plan);
    if (subscriptionLimit !== null) {
      const activeSubsCount = await db
        .selectFrom("subscriptions")
        .where("userId", "=", user.id)
        .where("status", "=", "active")
        .select((eb) => eb.fn.count("id").as("count"))
        .executeTakeFirstOrThrow();

      if (Number(activeSubsCount.count) >= subscriptionLimit) {
        return new Response(
          superjson.stringify({
            error: planAccess.TIER_LIMIT_CODE,
            message: `Your plan allows up to ${subscriptionLimit} active subscriptions. You are currently using ${Number(activeSubsCount.count)}. Upgrade your plan to add more.`,
            limit: subscriptionLimit,
            currentCount: Number(activeSubsCount.count),
          }),
          { status: 403 }
        );
      }
    }

    // If parentSubscriptionId is provided, fetch parent and inherit category if not specified
    let category = input.category;
    if (input.parentSubscriptionId) {
      const parentSubscription = await db
        .selectFrom("subscriptions")
        .select(["id", "category"])
        .where("id", "=", input.parentSubscriptionId)
        .where("userId", "=", user.id)
        .executeTakeFirst();

      if (!parentSubscription) {
        throw new Error("Parent subscription not found");
      }

      // Inherit parent's category if not specified
      if (!category && parentSubscription.category) {
        category = parentSubscription.category;
      }
    }

    // Category is required if no parent to inherit from
    if (!category) {
      throw new Error("Category is required");
    }

    // Calculate yearly amount based on billing frequency
    const monthlyAmount = input.avgMonthlyAmount;
    let totalYearlyAmount = 0;

    if (input.billingFrequency === "monthly") {
      totalYearlyAmount = monthlyAmount * 12;
    } else if (input.billingFrequency === "yearly") {
      totalYearlyAmount = monthlyAmount;
    } else if (input.billingFrequency === "weekly") {
      totalYearlyAmount = monthlyAmount * 52;
    } else if (input.billingFrequency === "quarterly") {
      totalYearlyAmount = monthlyAmount * 4;
    } else {
      // unknown frequency - just estimate as monthly
      totalYearlyAmount = monthlyAmount * 12;
    }

    const subscription = await db.transaction().execute(async (trx) => {
      const newSubscription = await trx
        .insertInto("subscriptions")
        .values({
          userId: user.id,
          name: input.name,
          category: category,
          billingFrequency: input.billingFrequency,
          merchantKey: input.merchantKey || input.name,
          avgMonthlyAmount: monthlyAmount,
          totalYearlyAmount: totalYearlyAmount,
          status: input.status || 'active',
          notes: input.notes || null,
          startDate: input.startDate ? new Date(input.startDate) : null,
          domain: input.domain || null,
          iconUrl: input.iconUrl || null,
          nextExpectedCharge: input.nextExpectedCharge
            ? new Date(input.nextExpectedCharge)
            : null,
          parentSubscriptionId: input.parentSubscriptionId || null,
          cancelledAt: input.cancelledAt ? new Date(input.cancelledAt) : null,
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      // Record initial price history
      await trx
        .insertInto("subscriptionPriceHistory")
        .values({
          subscriptionId: newSubscription.id,
          amount: monthlyAmount,
          recordedAt: new Date(),
        })
        .execute();

      return newSubscription;
    });

    return new Response(
      superjson.stringify({ subscription } satisfies OutputType)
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