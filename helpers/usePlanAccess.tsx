import { useAuth } from "./useAuth";
import { useDemoMode } from "./useDemoMode";
import { planAccess, FeatureId, PlanId } from "./planAccess";

/**
 * Hook that returns plan entitlement methods and data for the current authenticated user (or demo state).
 */
export const usePlanAccess = () => {
  const { authState } = useAuth();
  const { isDemoMode } = useDemoMode();

  const isLoading = authState.type === "loading";
  
  // Resolve plan. Demo mode showcases all features as "lifetime".
  // Fallback to "starter" for unauthenticated or loading.
  let plan: PlanId = "starter";
  
  if (isDemoMode) {
    plan = "lifetime";
  } else if (authState.type === "authenticated") {
    plan = authState.user.plan;
  }

  const planLabel = planAccess.getPlanLabel(plan);
  const subscriptionLimit = planAccess.getSubscriptionLimit(plan);

  const hasFeature = (feature: FeatureId) => {
    return planAccess.hasFeature(plan, feature);
  };

  const requiredPlanFor = (feature: FeatureId) => {
    return planAccess.requiredPlanFor(feature);
  };

  return {
    plan,
    planLabel,
    isLoading,
    isDemoMode,
    subscriptionLimit,
    hasFeature,
    requiredPlanFor,
  };
};