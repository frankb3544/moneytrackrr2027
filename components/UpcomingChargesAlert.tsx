import React, { useState, useEffect } from "react";
import { useSubscriptions } from "../helpers/subscriptionHooks";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./Collapsible";
import { Button } from "./Button";
import { Bell, ChevronDown, X, AlertTriangle } from "lucide-react";
import { addDays, isBefore, parseISO, startOfDay, isAfter } from "date-fns";
import { Skeleton } from "./Skeleton";
import styles from "./UpcomingChargesAlert.module.css";

const STORAGE_KEY = "upcoming_charges_alert_dismissed";

export const UpcomingChargesAlert = () => {
  const { data, isLoading } = useSubscriptions();
  const [isVisible, setIsVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isDismissed, setIsDismissed] = useState(true); // Default to true to avoid flash

  useEffect(() => {
    // Check session storage on mount
    const dismissed = sessionStorage.getItem(STORAGE_KEY) === "true";
    setIsDismissed(dismissed);
  }, []);

  const upcomingSubscriptions = React.useMemo(() => {
    if (!data?.subscriptions) return [];

    const now = new Date();
    const twoDaysFromNow = addDays(now, 2);
    // Start of today to include things due today that haven't passed yet in strict time
    const startOfToday = startOfDay(now);

    return data.subscriptions.filter((sub) => {
      if (sub.status !== "active" || !sub.nextExpectedCharge) return false;
      
      const chargeDate = typeof sub.nextExpectedCharge === 'string' 
        ? parseISO(sub.nextExpectedCharge) 
        : sub.nextExpectedCharge;

      // Check if date is valid
      if (isNaN(chargeDate.getTime())) return false;

      return (
        (isAfter(chargeDate, startOfToday) || chargeDate.getTime() === startOfToday.getTime()) &&
        isBefore(chargeDate, twoDaysFromNow)
      );
    });
  }, [data]);

  useEffect(() => {
    if (!isLoading && upcomingSubscriptions.length > 0 && !isDismissed) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [isLoading, upcomingSubscriptions, isDismissed]);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem(STORAGE_KEY, "true");
  };

  if (isLoading) {
    return null; // Or a skeleton if we want to reserve space, but alerts usually pop in
  }

  if (!isVisible || upcomingSubscriptions.length === 0) {
    return null;
  }

  const totalAmount = upcomingSubscriptions.reduce(
    (sum, sub) => sum + Number(sub.avgMonthlyAmount || 0),
    0
  );

  return (
    <div className={styles.alertContainer}>
      <Collapsible open={isOpen} onOpenChange={setIsOpen} className={styles.collapsible}>
        <div className={styles.header}>
          <div className={styles.mainContent}>
            <div className={styles.iconWrapper}>
              <Bell className={styles.bellIcon} size={20} />
              <div className={styles.badge}>{upcomingSubscriptions.length}</div>
            </div>
            
            <div className={styles.textContent}>
              <h3 className={styles.title}>
                Upcoming Charges: <span className={styles.amount}>${totalAmount.toFixed(2)}</span>
              </h3>
              <p className={styles.subtitle}>
                {upcomingSubscriptions.length} subscription{upcomingSubscriptions.length !== 1 ? 's' : ''} due within 48 hours
              </p>
            </div>
          </div>

          <div className={styles.actions}>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="sm" className={styles.expandButton}>
                {isOpen ? "Hide Details" : "View Details"}
                <ChevronDown
                  size={16}
                  className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ""}`}
                />
              </Button>
            </CollapsibleTrigger>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={handleDismiss}
              className={styles.dismissButton}
              aria-label="Dismiss alert"
            >
              <X size={16} />
            </Button>
          </div>
        </div>

        <CollapsibleContent className={styles.content}>
          <div className={styles.list}>
            {upcomingSubscriptions.map((sub) => (
              <div key={sub.id} className={styles.listItem}>
                <div className={styles.itemInfo}>
                  <span className={styles.itemName}>{sub.name}</span>
                  <span className={styles.itemDate}>
                    Due {new Date(sub.nextExpectedCharge!).toLocaleDateString()}
                  </span>
                </div>
                <span className={styles.itemAmount}>
                  ${Number(sub.avgMonthlyAmount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
};