import React, { useEffect, useState, useCallback } from "react";
import { Share, PlusSquare, X, Download } from "lucide-react";
import { Button } from "./Button";
import styles from "./InstallPrompt.module.css";

export interface InstallPromptProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

// Keep a reference to the event from the browser
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const STORAGE_KEY = "mt_install_dismissed";

export const InstallPrompt: React.FC<InstallPromptProps> = ({
  open: controlledOpen,
  onOpenChange,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [platform, setPlatform] = useState<"ios" | "android" | null>(null);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);

  const isControlled = controlledOpen !== undefined;
  const showPrompt = isControlled ? controlledOpen : isVisible;

  const handleClose = useCallback(() => {
    if (!isControlled) {
      setIsVisible(false);
      try {
        localStorage.setItem(STORAGE_KEY, "true");
      } catch (e) {
        // Ignore localStorage errors (e.g. incognito mode)
      }
    }
    onOpenChange?.(false);
  }, [isControlled, onOpenChange]);

  useEffect(() => {
    // SSR guard
    if (typeof window === "undefined" || typeof navigator === "undefined") {
      return;
    }

    // Check if running in standalone mode (installed)
    const isStandaloneMode =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-ignore iOS proprietary
      navigator.standalone === true;

    if (isStandaloneMode) {
      return;
    }

    // Android/Chrome flow detection
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
      setPlatform("android");

      // Auto-show unless dismissed previously or controlled externally
      if (!isControlled) {
        const isDismissed = localStorage.getItem(STORAGE_KEY) === "true";
        if (!isDismissed) setIsVisible(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // iOS flow detection (no native prompt available, manual instructions)
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent) && !(window as any).MSStream;

    if (isIosDevice) {
      setPlatform("ios");
      // Auto-show unless dismissed previously or controlled externally
      if (!isControlled) {
        const isDismissed = localStorage.getItem(STORAGE_KEY) === "true";
        if (!isDismissed) setIsVisible(true);
      }
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, [isControlled]);

  const handleInstallClick = async () => {
    if (!installEvent) return;
    try {
      await installEvent.prompt();
      const { outcome } = await installEvent.userChoice;
      if (outcome === "accepted") {
        setIsVisible(false);
        onOpenChange?.(false);
      }
    } catch (err) {
      console.error("Installation failed:", err);
    }
  };

  if (!showPrompt || !platform) return null;

  return (
    <div className={styles.promptOverlay}>
      <div className={styles.promptCard} role="dialog" aria-labelledby="install-title">
        <button className={styles.closeButton} onClick={handleClose} aria-label="Close prompt">
          <X size={20} />
        </button>

        <div className={styles.promptHeader}>
          <img src="/_cdn/static/icon-192.png" alt="" className={styles.appIcon} />
          <div>
            <h3 id="install-title" className={styles.title}>Install MoneyTrackrr</h3>
            <p className={styles.subtitle}>Track your subs easily.</p>
          </div>
        </div>

        {platform === "ios" ? (
          <div className={styles.iosInstructions}>
            <p>To install the app on your device:</p>
            <ol>
              <li>
                Tap <Share size={16} className={styles.inlineIcon} /> below
              </li>
              <li>
                Select <strong>Add to Home Screen</strong> <PlusSquare size={16} className={styles.inlineIcon} />
              </li>
              <li>Tap <strong>Add</strong> at the top right</li>
            </ol>
          </div>
        ) : (
          <div className={styles.androidActions}>
            <Button
              className={styles.installButton}
              onClick={handleInstallClick}
              disabled={!installEvent}
            >
              <Download size={18} />
              Add to Home Screen
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};