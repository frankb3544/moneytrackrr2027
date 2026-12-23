import { schema, OutputType, HealthScoreBreakdown, Recommendation } from "./insights_GET.schema";
import superjson from "superjson";
import { getServerUserSession } from "../../helpers/getServerUserSession";
import { db } from "../../helpers/db";
import { planAccess } from "../../helpers/planAccess";

export async function handle(request: Request) {
  try {
    const { user } = await getServerUserSession(request);

    // Enforce plan access for insights feature
    const feature: "insights" = "insights";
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

    // Get user budget settings
    const userData = await db
      .selectFrom("users")
      .select(["monthlyBudget", "budgetAlertThreshold"])
      .where("id", "=", user.id)
      .executeTakeFirstOrThrow();

    const monthlyBudget = userData.monthlyBudget ? Number(userData.monthlyBudget) : null;

    // Get active subscriptions
    const subscriptions = await db
      .selectFrom("subscriptions")
      .selectAll()
      .where("userId", "=", user.id)
      .where("status", "=", "active")
      .execute();

    // Calculate current spending
    const currentSpending = subscriptions.reduce(
      (sum, sub) => sum + Number(sub.avgMonthlyAmount || 0),
      0
    );

    const recommendations: Recommendation[] = [];

    // === BUDGET ADHERENCE SCORE (40 points max) ===
    let budgetAdherenceScore = 0;
    let budgetAdherenceDesc = "";

    if (monthlyBudget === null) {
      budgetAdherenceScore = 0;
      budgetAdherenceDesc = "No budget set. Set a budget to track your spending.";
    } else if (currentSpending <= monthlyBudget) {
      budgetAdherenceScore = 40;
      const percentUsed = (currentSpending / monthlyBudget) * 100;
      budgetAdherenceDesc = `Within budget (${percentUsed.toFixed(0)}% used)`;
    } else {
      const overBudget = currentSpending - monthlyBudget;
      const overPercentage = (overBudget / monthlyBudget) * 100;
      // Scale score: over by 50% = 20 points, over by 100% = 0 points
      budgetAdherenceScore = Math.max(0, 40 - (overPercentage / 100) * 40);
      budgetAdherenceDesc = `Over budget by $${overBudget.toFixed(2)} (${overPercentage.toFixed(0)}%)`;

      // Add recommendation to reduce spending
      const sortedByAmount = [...subscriptions].sort(
        (a, b) => Number(a.avgMonthlyAmount || 0) - Number(b.avgMonthlyAmount || 0)
      );
      
      let accumulated = 0;
      const subsToConsider: typeof subscriptions = [];
      for (const sub of sortedByAmount) {
        if (accumulated >= overBudget) break;
        subsToConsider.push(sub);
        accumulated += Number(sub.avgMonthlyAmount || 0);
      }

      recommendations.push({
        type: "budget",
        priority: "high",
        title: `Reduce spending by $${overBudget.toFixed(2)}/mo`,
        description: `To hit your $${monthlyBudget.toFixed(0)}/mo goal, consider pausing these subscriptions:`,
        potentialSavings: accumulated,
        actionItems: subsToConsider.map((sub) => ({
          subscriptionId: sub.id,
          name: sub.name,
          amount: Number(sub.avgMonthlyAmount || 0),
          action: "pause or cancel",
        })),
      });
    }

    // === BILLING OPTIMIZATION RECOMMENDATION (No longer a score factor) ===
    const monthlyBilled = subscriptions.filter(
      (sub) => sub.billingFrequency === "monthly"
    );
    const annualBilled = subscriptions.filter(
      (sub) => sub.billingFrequency === "yearly"
    );

    const totalSubs = subscriptions.length;
    const unoptimizedCount = monthlyBilled.length;

    if (monthlyBilled.length > 0) {
      // Estimate savings: 2 months free per year (16.67% savings)
      const monthlyCost = monthlyBilled.reduce(
        (sum, sub) => sum + Number(sub.avgMonthlyAmount || 0),
        0
      );
      const annualSavings = monthlyCost * 2; // ~2 months free

      recommendations.push({
        type: "billing",
        priority: "medium",
        title: `Switch to annual billing to save $${annualSavings.toFixed(0)}/yr`,
        description: "These subscriptions likely offer annual discounts:",
        potentialSavings: annualSavings,
        actionItems: monthlyBilled.map((sub) => ({
          subscriptionId: sub.id,
          name: sub.name,
          amount: Number(sub.avgMonthlyAmount || 0),
          action: "switch to annual billing",
        })),
      });
    }

    // === CATEGORY ORGANIZATION SCORE (30 points max) ===
    const unassignedSubs = subscriptions.filter(
      (sub) => !sub.category || sub.category === "other"
    );
    const unassignedCount = unassignedSubs.length;

    let categoryOrganizationScore = 30;
    if (totalSubs > 0) {
      categoryOrganizationScore = Math.round(30 * (1 - unassignedCount / totalSubs));
    }

    let categoryOrganizationDesc = "";
    if (unassignedCount === 0) {
      categoryOrganizationDesc = "All subscriptions categorized";
    } else {
      categoryOrganizationDesc = `${unassignedCount} subscription${unassignedCount > 1 ? "s" : ""} need${unassignedCount === 1 ? "s" : ""} categorization`;
    }

    if (unassignedCount > 0) {
      recommendations.push({
        type: "category",
        priority: unassignedCount >= 3 ? "high" : "medium",
        title: `Categorize ${unassignedCount} unassigned item${unassignedCount > 1 ? "s" : ""}`,
        description: "Assigning proper categories helps identify overlap and optimize spending",
        potentialSavings: 0,
        actionItems: unassignedSubs.map((sub) => ({
          subscriptionId: sub.id,
          name: sub.name,
          amount: Number(sub.avgMonthlyAmount || 0),
          action: "assign a category",
        })),
      });
    }

    // === SERVICE OVERLAP SCORE (30 points max) ===
    const categoryMap = new Map<
      string,
      { subs: typeof subscriptions; total: number }
    >();

    for (const sub of subscriptions) {
      if (!sub.category || sub.category === "other" || sub.category === "utilities") continue;
      const existing = categoryMap.get(sub.category) || { subs: [], total: 0 };
      existing.subs.push(sub);
      existing.total += Number(sub.avgMonthlyAmount || 0);
      categoryMap.set(sub.category, existing);
    }

    const duplicateCategories = Array.from(categoryMap.entries()).filter(
      ([_, data]) => data.subs.length > 1
    );

    let serviceOverlapScore = 30;
    if (duplicateCategories.length > 0) {
      // Deduct 10 points per duplicate category, min 0
      serviceOverlapScore = Math.max(0, 30 - duplicateCategories.length * 10);
    }

    let serviceOverlapDesc = "";
    if (duplicateCategories.length === 0) {
      serviceOverlapDesc = "No duplicate services detected";
    } else {
      serviceOverlapDesc = `${duplicateCategories.length} ${duplicateCategories.length > 1 ? "categories" : "category"} with overlapping services`;
    }

    if (duplicateCategories.length > 0) {
      for (const [category, data] of duplicateCategories) {
        // Sort by amount descending, suggest keeping the most valuable one
        const sorted = [...data.subs].sort(
          (a, b) => Number(b.avgMonthlyAmount || 0) - Number(a.avgMonthlyAmount || 0)
        );
        const potentialSavings = sorted
          .slice(1)
          .reduce((sum, sub) => sum + Number(sub.avgMonthlyAmount || 0), 0);

        // Use a human-readable display name for the category
        const categoryDisplayName = category
          .split('_')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        recommendations.push({
          type: "overlap",
          priority: "medium",
          title: `Consolidate ${categoryDisplayName} tools to save $${potentialSavings.toFixed(0)}/mo`,
          description: `You have ${data.subs.length} subscriptions in this category. Consider keeping just one:`,
          potentialSavings: potentialSavings * 12,
          actionItems: sorted.slice(1).map((sub) => ({
            subscriptionId: sub.id,
            name: sub.name,
            amount: Number(sub.avgMonthlyAmount || 0),
            action: "cancel to consolidate",
          })),
        });
      }
    }

    // Calculate overall score
    const overallScore = Math.min(
      100,
      Math.round(
        budgetAdherenceScore + categoryOrganizationScore + serviceOverlapScore
      )
    );

    // Sort recommendations by priority and potential savings
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    recommendations.sort(
      (a, b) =>
        priorityOrder[a.priority] - priorityOrder[b.priority] ||
        b.potentialSavings - a.potentialSavings
    );

    const breakdown: HealthScoreBreakdown = {
      budgetAdherence: {
        score: Math.round(budgetAdherenceScore),
        maxScore: 40,
        description: budgetAdherenceDesc,
      },
      categoryOrganization: {
        score: Math.round(categoryOrganizationScore),
        maxScore: 30,
        description: categoryOrganizationDesc,
      },
      serviceOverlap: {
        score: Math.round(serviceOverlapScore),
        maxScore: 30,
        description: serviceOverlapDesc,
      },
    };

    return new Response(
      superjson.stringify({
        overallScore,
        breakdown,
        recommendations,
        topRecommendation: recommendations.length > 0 ? recommendations[0] : null,
        hasBudgetSet: monthlyBudget !== null,
        currentSpending,
        budgetLimit: monthlyBudget,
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