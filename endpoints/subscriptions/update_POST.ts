import { schema, OutputType } from "./update_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const input = schema.parse(json);

    // Fetch current subscription to recalculate if needed
    const current = await db
      .selectFrom("subscriptions")
      .selectAll()
      .where("id", "=", input.id)
      .where("userId", "=", user.id)
      .executeTakeFirst();

    if (!current) {
      throw new Error("Subscription not found");
    }

    const updateData: Record<string, any> = {};
    
    if (input.name !== undefined) updateData.name = input.name;
    if (input.category !== undefined) updateData.category = input.category;
    if (input.billingFrequency !== undefined) updateData.billingFrequency = input.billingFrequency;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.notes !== undefined) updateData.notes = input.notes || null;
    if (input.startDate !== undefined) updateData.startDate = input.startDate ? new Date(input.startDate) : null;
    if (input.iconUrl !== undefined) updateData.iconUrl = input.iconUrl || null;
    if (input.domain !== undefined) updateData.domain = input.domain || null;
    if (input.nextExpectedCharge !== undefined) updateData.nextExpectedCharge = new Date(input.nextExpectedCharge);
    if (input.cancelledAt !== undefined) updateData.cancelledAt = input.cancelledAt ? new Date(input.cancelledAt) : null;
    if (input.parentSubscriptionId !== undefined) {
      // Validate parent subscription exists and belongs to user
      if (input.parentSubscriptionId !== null) {
        const parentExists = await db
          .selectFrom("subscriptions")
          .select("id")
          .where("id", "=", input.parentSubscriptionId)
          .where("userId", "=", user.id)
          .executeTakeFirst();
        
        if (!parentExists) {
          throw new Error("Parent subscription not found");
        }
      }
      updateData.parentSubscriptionId = input.parentSubscriptionId;
    }
    
    // Recalculate totalYearlyAmount if avgMonthlyAmount or billingFrequency changes
    const newMonthlyAmount = input.avgMonthlyAmount !== undefined ? input.avgMonthlyAmount : Number(current.avgMonthlyAmount || 0);
    const newFrequency = input.billingFrequency !== undefined ? input.billingFrequency : current.billingFrequency;

    if (input.avgMonthlyAmount !== undefined) {
      updateData.avgMonthlyAmount = input.avgMonthlyAmount;
    }

    if (input.avgMonthlyAmount !== undefined || input.billingFrequency !== undefined) {
      let totalYearlyAmount = 0;
      
      if (newFrequency === "monthly") {
        totalYearlyAmount = newMonthlyAmount * 12;
      } else if (newFrequency === "yearly") {
        totalYearlyAmount = newMonthlyAmount;
      } else if (newFrequency === "weekly") {
        totalYearlyAmount = newMonthlyAmount * 52;
      } else if (newFrequency === "quarterly") {
        totalYearlyAmount = newMonthlyAmount * 4;
      } else {
        totalYearlyAmount = newMonthlyAmount * 12;
      }
      
      updateData.totalYearlyAmount = totalYearlyAmount;
    }
    
    updateData.updatedAt = new Date();

    const subscription = await db
      .updateTable("subscriptions")
      .set(updateData)
      .where("id", "=", input.id)
      .where("userId", "=", user.id)
      .returningAll()
      .executeTakeFirstOrThrow();

    // Record price history if avgMonthlyAmount was changed
    if (input.avgMonthlyAmount !== undefined) {
      console.log(`Price change detected for subscription ${input.id}, checking history...`);
      
      // Get the last recorded price from history
      const lastPriceRecord = await db
        .selectFrom("subscriptionPriceHistory")
        .select("amount")
        .where("subscriptionId", "=", input.id)
        .orderBy("recordedAt", "desc")
        .executeTakeFirst();

      const lastAmount = lastPriceRecord ? Number(lastPriceRecord.amount) : null;
      const newAmount = input.avgMonthlyAmount;

      // Only insert if the price actually changed
      if (lastAmount === null || lastAmount !== newAmount) {
        await db
          .insertInto("subscriptionPriceHistory")
          .values({
            subscriptionId: input.id,
            amount: newAmount.toString(),
          })
          .execute();
        
        console.log(`Recorded new price ${newAmount} for subscription ${input.id} (previous: ${lastAmount})`);
      } else {
        console.log(`Price unchanged for subscription ${input.id}, skipping history record`);
      }
    }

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