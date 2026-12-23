import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  postImportSubscriptions,
  InputType,
  OutputType,
} from "../endpoints/subscriptions/import_POST.schema";

export const useImportSubscriptions = () => {
  const queryClient = useQueryClient();

  return useMutation<OutputType, Error, InputType>({
    mutationFn: (variables) => postImportSubscriptions(variables),
    onSuccess: () => {
      // Invalidate relevant subscription-related data so UI refreshes automatically
      queryClient.invalidateQueries({ queryKey: ["subscriptions"] });
    },
  });
};