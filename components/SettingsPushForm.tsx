import React from "react";
import { Switch } from "./Switch";
import { Button } from "./Button";
import { Bell, Info } from "lucide-react";
import { usePushNotifications } from "../helpers/usePushNotifications";
import styles from "./SettingsPushForm.module.css";

export const SettingsPushForm = () => {
  const { pushEnabled, isPending, enable, disable, sendTest, isTestPending } = usePushNotifications();

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <Bell size={20} className={styles.sectionIcon} />
        <h3>Browser Notifications</h3>
      </div>

      <div className={styles.switchRow}>
        <div className={styles.switchLabelContainer}>
          <label htmlFor="push-toggle" className={styles.switchLabel}>
            Push Notifications
          </label>
          <p className={styles.switchDescription}>
            Get browser and desktop alerts before subscription charges hit, when you approach your budget, and a weekly digest.
          </p>
        </div>
        <Switch
          id="push-toggle"
          checked={pushEnabled}
          onCheckedChange={(checked) => (checked ? enable() : disable())}
          disabled={isPending}
        />
      </div>

      <div className={styles.testActionRow}>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => sendTest({})}
          disabled={isTestPending}
        >
          {isTestPending ? "Sending..." : "Send Test Notification"}
        </Button>
      </div>

      <div className={styles.infoBox}>
        <Info size={18} className={styles.infoIcon} />
        <span>
          <strong>Note for iOS users:</strong> On iPhone and iPad, you must add MoneyTrackrr to your Home Screen before browser notifications can work (Safari does not support them in a normal tab).
        </span>
      </div>
    </div>
  );
};