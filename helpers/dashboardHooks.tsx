import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "../endpoints/dashboard/summary_GET.schema";
import { useDemoMode } from "./useDemoMode";
import { getDemoDashboardSummary } from "./demoData";

export const DASHBOARD_QUERY_KEY = ["dashboard"] as const;

export function useDashboardSummary() {
  const { isDemoMode } = useDemoMode();

  return useQuery({
    queryKey: DASHBOARD_QUERY_KEY,
    queryFn: async () => {
      if (isDemoMode) {
        // Simulate a small network delay for realism
        await new Promise((resolve) => setTimeout(resolve, 500));
        return getDemoDashboardSummary();
      }
      return getDashboardSummary();
    },
  });
}