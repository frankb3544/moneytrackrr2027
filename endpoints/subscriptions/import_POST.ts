import { schema, OutputType } from "./import_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import { planAccess } from "../../helpers/planAccess";
import { z } from "zod";
import {
  SubscriptionCategoryArrayValues,
  BillingFrequencyArrayValues,
  SubscriptionStatusArrayValues,
} from "../../helpers/schema";

// Internal schema to validate the structure of the JSON string
const importJsonSchema = z.object({
  metadata: z.object({
    exportVersion: z.literal("2.0"),
  }),
  subscriptions: z.array(
    z.object({
      name: z.string(),
      category: z.enum(SubscriptionCategoryArrayValues).nullable().optional(),
      billingFrequency: z.enum(BillingFrequencyArrayValues).nullable().optional(),
      avgMonthlyAmount: z.number().nullable().optional(),
      status: z.enum(SubscriptionStatusArrayValues).nullable().optional(),
      startDate: z.string().nullable().optional(),
      nextExpectedCharge: z.string().nullable().optional(),
      notes: z.string().nullable().optional(),
      merchantKey: z.string().nullable().optional(),
    })
  ),
});

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    // Enforce plan access for dataImport feature
    const feature: "dataImport" = "dataImport";
    if (!planAccess.hasFeature(user.plan, feature)) {
      console.error(`Plan access denied: user ${user.id} on ${user.plan} plan requires ${planAccess.requiredPlanFor(feature)} for ${feature}.`);
      return new Response(
        superjson.stringify({
          error: planAccess.PLAN_ERROR_CODE,
          message: planAccess.planUpgradeMessage(feature),
          requiredPlan: planAccess.requiredPlanFor(feature),
          feature,
        }),
        { status: 403 }
      );
    }

    const json = superjson.parse(await request.text());
    const { data } = schema.parse(json);

    let parsedData: unknown;
    try {
      parsedData = JSON.parse(data);
    } catch (e) {
      return new Response(
        superjson.stringify({ error: "Provided data is not valid JSON." }),
        { status: 400 }
      );
    }

    const validationResult = importJsonSchema.safeParse(parsedData);
    if (!validationResult.success) {
      return new Response(
        superjson.stringify({
          error: "Invalid export format. Expected v2.0 format.",
        }),
        { status: 400 }
      );
    }

    let imported = 0;
    let skipped = 0;
    const subsToInsert = [];

    for (const sub of validationResult.data.subscriptions) {
      // Minimal required validation to safely insert a subscription
      if (!sub.name || !sub.avgMonthlyAmount || !sub.billingFrequency) {
        skipped++;
        continue;
      }

      const monthlyAmount = sub.avgMonthlyAmount;
      let totalYearlyAmount = 0;

      if (sub.billingFrequency === "monthly") {
        totalYearlyAmount = monthlyAmount * 12;
      } else if (sub.billingFrequency === "yearly") {
        totalYearlyAmount = monthlyAmount;
      } else if (sub.billingFrequency === "weekly") {
        totalYearlyAmount = monthlyAmount * 52;
      } else if (sub.billingFrequency === "quarterly") {
        totalYearlyAmount = monthlyAmount * 4;
      } else {
        totalYearlyAmount = monthlyAmount * 12; // Unknown defaults to monthly
      }

      subsToInsert.push({
        userId: user.id,
        name: sub.name,
        category: sub.category || "other",
        billingFrequency: sub.billingFrequency,
        merchantKey: sub.merchantKey || sub.name,
        avgMonthlyAmount: monthlyAmount,
        totalYearlyAmount: totalYearlyAmount,
        status: sub.status || "active",
        notes: sub.notes || null,
        startDate: sub.startDate ? new Date(sub.startDate) : null,
        nextExpectedCharge: sub.nextExpectedCharge
          ? new Date(sub.nextExpectedCharge)
          : null,
      });
    }

    if (subsToInsert.length > 0) {
      // Perform batched insert for performance optimization
      await db.insertInto("subscriptions").values(subsToInsert).execute();
      imported = subsToInsert.length;
    }

    return new Response(
      superjson.stringify({ imported, skipped } satisfies OutputType)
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