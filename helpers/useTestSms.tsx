import { useMutation } from "@tanstack/react-query";
import { postTestSms, OutputType } from "../endpoints/notifications/test-sms_POST.schema";
import { toast } from "sonner";

/**
 * Hook to trigger a test SMS notification.
 * Handles loading states and displays success/error toasts.
 */
export const useTestSms = () => {
  return useMutation<OutputType, Error, void>({
    mutationFn: () => postTestSms({}),
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send test SMS");
    },
  });
};