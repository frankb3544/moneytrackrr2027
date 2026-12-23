import { useState, useEffect, useCallback } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { onPushEnabledChange, enablePush, disablePush } from "./pushClient";
import { postTest, InputType } from "../endpoints/notifications/push/test_POST.schema";

export const usePushNotifications = () => {
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);
  const [isPending, setIsPending] = useState<boolean>(false);

  useEffect(() => {
    // onPushEnabledChange returns a cleanup function
    const unsubscribe = onPushEnabledChange(setPushEnabled);
    return () => unsubscribe();
  }, []);

  const enable = useCallback(async () => {
    setIsPending(true);
    try {
      await enablePush();
      
      if (
        typeof window === "undefined" ||
        typeof Notification === "undefined" ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      ) {
        toast.error("Unsupported browser", {
          description: "This browser doesn't support push notifications.",
        });
        return;
      }

      if (Notification.permission === "denied") {
        let isIframe = false;
        try {
          isIframe = window.self !== window.top;
        } catch {
          isIframe = true;
        }

        toast.error("Notifications blocked", {
          description: isIframe
            ? "Notification permission cannot be granted inside an embedded preview. Please open the app in its own browser tab at https://moneytrackrr.com/settings."
            : "Notifications are blocked for this site. Please allow them in your browser's site settings (padlock icon in the address bar) and try again.",
        });
        return;
      }

      if (Notification.permission === "default") {
        toast.warning("Permission prompt dismissed", {
          description: "Please try again.",
        });
        return;
      }

      if (Notification.permission === "granted") {
        toast.success("Push notifications enabled", {
          description: "Use the Send Test Notification button to confirm delivery.",
        });
      }
    } catch (error) {
      toast.error("Failed to enable push notifications", {
        description: error instanceof Error ? error.message : "Please check your browser settings.",
      });
    } finally {
      setIsPending(false);
    }
  }, []);

  const disable = useCallback(async () => {
    setIsPending(true);
    try {
      await disablePush();
      toast.success("Push notifications disabled");
    } catch (error) {
      toast.error("Failed to disable push notifications", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsPending(false);
    }
  }, []);

  const { mutate: sendTest, isPending: isTestPending } = useMutation({
    mutationFn: (body: InputType = {}) => postTest(body),
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message);
      } else {
        toast.warning(data.message);
      }
    },
    onError: (error) => {
      toast.error("Failed to send test push", {
        description: error instanceof Error ? error.message : "Unknown error",
      });
    },
  });

  return {
    pushEnabled,
    isPending,
    enable,
    disable,
    sendTest,
    isTestPending,
  };
};