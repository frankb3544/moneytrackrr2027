import { schema, OutputType } from "./budget_POST.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);
    const json = superjson.parse(await request.text());
    const { monthlyBudget, budgetAlertThreshold } = schema.parse(json);

    const updatedUser = await db
      .updateTable("users")
      .set({
        monthlyBudget: monthlyBudget !== null ? String(monthlyBudget) : null,
        budgetAlertThreshold,
        updatedAt: new Date(),
      })
      .where("id", "=", user.id)
      .returning(["monthlyBudget", "budgetAlertThreshold"])
      .executeTakeFirstOrThrow();

    return new Response(
      superjson.stringify({
        monthlyBudget: updatedUser.monthlyBudget ? Number(updatedUser.monthlyBudget) : null,
        budgetAlertThreshold: updatedUser.budgetAlertThreshold,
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