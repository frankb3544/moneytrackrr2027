import { useMutation } from "@tanstack/react-query";
import { postTestEmail, InputType } from "../endpoints/notifications/test-email_POST.schema";
import { toast } from "sonner";

/**
 * Hook to trigger a test email notification.
 * Uses the postTestEmail endpoint and provides loading/error states via toast notifications.
 */
export const useTestEmail = () => {
  return useMutation({
    mutationFn: (body: InputType = {}) => postTestEmail(body),
    onSuccess: (data) => {
      toast.success(data.message);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Failed to send test email");
    }
  });
};