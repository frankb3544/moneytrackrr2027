import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBudget } from "../endpoints/user/budget_GET.schema";
import { updateBudget, InputType as UpdateInput } from "../endpoints/user/budget_POST.schema";
import { useDemoMode } from "./useDemoMode";
import { getDemoBudget } from "./demoData";
import { toast } from "sonner";

export const BUDGET_QUERY_KEY = ["user", "budget"] as const;

export function useBudget() {
  const { isDemoMode } = useDemoMode();

  return useQuery({
    queryKey: BUDGET_QUERY_KEY,
    queryFn: async () => {
      if (isDemoMode) {
        // Simulate a small network delay for realism
        await new Promise((resolve) => setTimeout(resolve, 400));
        return getDemoBudget();
      }
      return getBudget();
    },
  });
}

export function useUpdateBudget() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useDemoMode();

  return useMutation({
    mutationFn: async (data: UpdateInput) => {
      if (isDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        toast.info("This is a demo. Sign up to set your budget!");
        throw new Error("Demo mode restriction");
      }
      return updateBudget(data);
    },
    onSuccess: (data) => {
      queryClient.setQueryData(BUDGET_QUERY_KEY, data);
      // Also invalidate dashboard as it might use budget info
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}