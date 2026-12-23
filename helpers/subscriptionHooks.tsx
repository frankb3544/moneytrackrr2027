import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSubscriptions } from "../endpoints/subscriptions/list_GET.schema";
import { createSubscription, InputType as CreateInput } from "../endpoints/subscriptions/create_POST.schema";
import { updateSubscription, InputType as UpdateInput } from "../endpoints/subscriptions/update_POST.schema";
import { deleteSubscription } from "../endpoints/subscriptions/delete_POST.schema";
import { useDemoMode } from "./useDemoMode";
import { getDemoSubscriptions } from "./demoData";
import { toast } from "sonner";

export const SUBSCRIPTIONS_QUERY_KEY = ["subscriptions"] as const;

export function useSubscriptions() {
  const { isDemoMode } = useDemoMode();

  return useQuery({
    queryKey: SUBSCRIPTIONS_QUERY_KEY,
    queryFn: async () => {
      if (isDemoMode) {
        // Simulate a small network delay for realism
        await new Promise((resolve) => setTimeout(resolve, 600));
        return getDemoSubscriptions();
      }
      return getSubscriptions();
    },
  });
}

export function useSubscriptionById(id: number | undefined) {
  const { data } = useSubscriptions();
  
  if (!id || !data?.subscriptions) {
    return undefined;
  }
  
  return data.subscriptions.find(sub => sub.id === id);
}

export function useCreateSubscription() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useDemoMode();

  return useMutation({
    mutationFn: async (data: CreateInput) => {
      if (isDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        toast.info("This is a demo. Sign up to add subscriptions!");
        throw new Error("Demo mode restriction");
      }
      return createSubscription(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useUpdateSubscription() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useDemoMode();

  return useMutation({
    mutationFn: async (data: UpdateInput) => {
      if (isDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        toast.info("This is a demo. Sign up to edit subscriptions!");
        throw new Error("Demo mode restriction");
      }
      return updateSubscription(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useDeleteSubscription() {
  const queryClient = useQueryClient();
  const { isDemoMode } = useDemoMode();

  return useMutation({
    mutationFn: async (id: number) => {
      if (isDemoMode) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        toast.info("This is a demo. Sign up to delete subscriptions!");
        throw new Error("Demo mode restriction");
      }
      return deleteSubscription({ id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SUBSCRIPTIONS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}