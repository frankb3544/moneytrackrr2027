import { useQuery } from "@tanstack/react-query";
import { getInsights } from "../endpoints/subscriptions/insights_GET.schema";
import { useDemoMode } from "./useDemoMode";
import { getDemoInsights } from "./demoData";

export const INSIGHTS_QUERY_KEY = ["subscriptions", "insights"] as const;

export function useInsights() {
  const { isDemoMode } = useDemoMode();

  return useQuery({
    queryKey: INSIGHTS_QUERY_KEY,
    queryFn: async () => {
      if (isDemoMode) {
        // Simulate a small network delay for realism
        await new Promise((resolve) => setTimeout(resolve, 1000));
        return getDemoInsights();
      }
      return getInsights();
    },
  });
}