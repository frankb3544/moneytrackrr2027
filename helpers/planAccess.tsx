import { User } from "./User";

/**
 * Plan identifier derived from the User type.
 */
export type PlanId = "starter" | "pro" | "business" | "lifetime";

/**
 * Represents capabilities gated by subscription plans.
 */
export type FeatureId =
  | "unlimitedSubscriptions"
  | "healthScore"
  | "insights"
  | "spendingTrends"
  | "dataImport"
  | "dataExport"
  | "advancedExport"
  | "smsReminders";

/**
 * Numeric rank to determine hierarchy. Higher numbers inherit all capabilities of lower numbers.
 */
const PLAN_RANKS: Record<PlanId, number> = {
  starter: 0,
  pro: 1,
  business: 2,
  lifetime: 3,
};

/**
 * The minimum plan required for each feature.
 */
const FEATURE_REQUIREMENTS: Record<FeatureId, PlanId> = {
  unlimitedSubscriptions: "pro",
  healthScore: "pro",
  insights: "pro",
  spendingTrends: "pro",
  dataImport: "pro",
  dataExport: "pro",
  smsReminders: "pro",
  advancedExport: "business",
};

/**
 * Human-readable feature labels for upsell copy.
 */
const FEATURE_LABELS: Record<FeatureId, string> = {
  unlimitedSubscriptions: "Unlimited subscriptions",
  healthScore: "Health score",
  insights: "Subscription insights",
  spendingTrends: "Spending trends",
  dataImport: "CSV & bank statement import",
  dataExport: "Data export",
  advancedExport: "PDF & tax write-off export",
  smsReminders: "SMS reminders",
};

/**
 * Human-readable plan names.
 */
const PLAN_LABELS: Record<PlanId, string> = {
  starter: "Starter",
  pro: "Pro",
  business: "Business",
  lifetime: "Lifetime",
};

export const STARTER_SUBSCRIPTION_LIMIT = 3;

export const PLAN_ERROR_CODE = "PLAN_UPGRADE_REQUIRED";
export const TIER_LIMIT_CODE = "TIER_LIMIT_REACHED";

/**
 * Helper to get the minimum required plan for a feature.
 */
export const requiredPlanFor = (feature: FeatureId): PlanId => {
  return FEATURE_REQUIREMENTS[feature];
};

/**
 * Returns whether the provided plan has access to the feature.
 */
export const hasFeature = (plan: PlanId, feature: FeatureId): boolean => {
  const userRank = PLAN_RANKS[plan];
  const requiredPlan = requiredPlanFor(feature);
  const requiredRank = PLAN_RANKS[requiredPlan];

  return userRank >= requiredRank;
};

/**
 * Gets the maximum number of subscriptions allowed for a given plan.
 * Returns null if unlimited.
 */
export const getSubscriptionLimit = (plan: PlanId): number | null => {
  return plan === "starter" ? STARTER_SUBSCRIPTION_LIMIT : null;
};

/**
 * Gets the human-readable label for a plan.
 */
export const getPlanLabel = (plan: PlanId): string => {
  return PLAN_LABELS[plan];
};

/**
 * Gets the human-readable label for a feature.
 */
export const getFeatureLabel = (feature: FeatureId): string => {
  return FEATURE_LABELS[feature];
};

/**
 * Generates the standardized upsell message for a locked feature.
 */
export const planUpgradeMessage = (feature: FeatureId): string => {
  const required = requiredPlanFor(feature);
  const featureLabel = getFeatureLabel(feature);
  const planLabel = getPlanLabel(required);
  return `${featureLabel} requires the ${planLabel} plan.`;
};

/**
 * Unified namespace export.
 */
export const planAccess = {
  PLAN_RANKS,
  FEATURE_REQUIREMENTS,
  FEATURE_LABELS,
  PLAN_LABELS,
  STARTER_SUBSCRIPTION_LIMIT,
  PLAN_ERROR_CODE,
  TIER_LIMIT_CODE,
  requiredPlanFor,
  hasFeature,
  getSubscriptionLimit,
  getPlanLabel,
  getFeatureLabel,
  planUpgradeMessage,
};