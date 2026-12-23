import { schema, OutputType } from "./summary_GET.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    
    // 1. Subscription stats
    const subStats = await db
      .selectFrom("subscriptions")
      .select([
        db.fn.sum("avgMonthlyAmount").as("monthlyTotal"),
        db.fn.sum("totalYearlyAmount").as("yearlyTotal"),
        db.fn.count("id").as("count"),
      ])
      .where("userId", "=", user.id)
      .where("status", "=", "active")
      .executeTakeFirst();

    // 2. Top categories
    const topCategories = await db
      .selectFrom("subscriptions")
      .select([
        "category",
        db.fn.sum("avgMonthlyAmount").as("totalAmount"),
      ])
      .where("userId", "=", user.id)
      .where("status", "=", "active")
      .where("category", "is not", null)
      .groupBy("category")
      .orderBy("totalAmount", "desc")
      .limit(5)
      .execute();

    // 3. Upcoming charges (next 30 days)
    const now = new Date();
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(now.getDate() + 30);

    const upcomingCharges = await db
      .selectFrom("subscriptions")
      .selectAll()
      .where("userId", "=", user.id)
      .where("status", "=", "active")
      .where("nextExpectedCharge", ">=", now)
      .where("nextExpectedCharge", "<=", thirtyDaysLater)
      .orderBy("nextExpectedCharge", "asc")
      .execute();

    // 4. Recent subscriptions (5 most recently added/updated)
    const recentSubscriptions = await db
      .selectFrom("subscriptions")
      .selectAll()
      .where("userId", "=", user.id)
      .orderBy("updatedAt", "desc")
      .limit(5)
      .execute();

    return new Response(
      superjson.stringify({
        totalMonthlySpend: Number(subStats?.monthlyTotal || 0),
        totalYearlySpend: Number(subStats?.yearlyTotal || 0),
        subscriptionCount: Number(subStats?.count || 0),
        topCategories: topCategories.map(c => ({
          category: c.category!,
          amount: Number(c.totalAmount || 0)
        })),
        upcomingCharges,
        recentSubscriptions,
      } satisfies OutputType)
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