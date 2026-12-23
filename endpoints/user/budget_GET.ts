import { schema, OutputType } from "./budget_GET.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    const userData = await db
      .selectFrom("users")
      .select(["monthlyBudget", "budgetAlertThreshold"])
      .where("id", "=", user.id)
      .executeTakeFirstOrThrow();

    return new Response(
      superjson.stringify({
        monthlyBudget: userData.monthlyBudget ? Number(userData.monthlyBudget) : null,
        budgetAlertThreshold: userData.budgetAlertThreshold,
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