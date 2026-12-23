import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./Dialog";
import { Selectable } from "kysely";
import { Subscriptions } from "../helpers/schema";
import { AlertCircle } from "lucide-react";
import { SubscriptionIcon } from "./SubscriptionIcon";
import styles from "./SubscriptionListDialog.module.css";

type DialogType = 
  | { type: "monthly"; subscriptions: Selectable<Subscriptions>[] }
  | { type: "yearly"; subscriptions: Selectable<Subscriptions>[] }
  | { type: "active"; subscriptions: Selectable<Subscriptions>[] }
  | { type: "upcoming"; subscriptions: Selectable<Subscriptions>[]; total: number }
  | { type: "category"; subscriptions: Selectable<Subscriptions>[]; category: string; total: number }
  | null;

interface Props {
  dialogState: DialogType;
  onClose: () => void;
  className?: string;
}

const formatCurrency = (amount: number | string | null) => {
  if (amount === null) return "-";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount));
};

const formatDate = (date: Date | string | null) => {
  if (!date) return "-";
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getBillingFrequencyLabel = (frequency: string | null) => {
  if (!frequency) return "Unknown";
  return frequency.charAt(0).toUpperCase() + frequency.slice(1);
};

const getCategoryLabel = (category: string | null) => {
  if (!category) return "Other";
  return category
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const isWithin7Days = (date: Date | string | null) => {
  if (!date) return false;
  const targetDate = new Date(date);
  const now = new Date();
  const diffTime = targetDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays >= 0 && diffDays <= 7;
};

export const SubscriptionListDialog = ({ dialogState, onClose, className }: Props) => {
  if (!dialogState) return null;

  const getDialogTitle = () => {
    switch (dialogState.type) {
      case "monthly":
        return "Monthly Spend Breakdown";
      case "yearly":
        return "Yearly Spend Breakdown";
      case "active":
        return "Active Subscriptions";
      case "upcoming":
        return "Upcoming Charges (Next 30 Days)";
      case "category":
        return `${getCategoryLabel(dialogState.category)} Subscriptions`;
    }
  };

  const getDialogDescription = () => {
    switch (dialogState.type) {
      case "monthly":
        return "All active subscriptions sorted by monthly amount";
      case "yearly":
        return "All active subscriptions sorted by yearly amount";
      case "active":
        return "All currently active subscriptions";
      case "upcoming":
        return "Subscriptions with charges scheduled in the next 30 days";
      case "category":
        return `Subscriptions in the ${getCategoryLabel(dialogState.category).toLowerCase()} category`;
    }
  };

  const getSortedSubscriptions = () => {
    switch (dialogState.type) {
      case "monthly":
        return [...dialogState.subscriptions].sort(
          (a, b) => Number(b.avgMonthlyAmount || 0) - Number(a.avgMonthlyAmount || 0)
        );
      case "yearly":
        return [...dialogState.subscriptions].sort(
          (a, b) => Number(b.totalYearlyAmount || 0) - Number(a.totalYearlyAmount || 0)
        );
      case "upcoming":
        return [...dialogState.subscriptions].sort((a, b) => {
          const dateA = a.nextExpectedCharge ? new Date(a.nextExpectedCharge).getTime() : 0;
          const dateB = b.nextExpectedCharge ? new Date(b.nextExpectedCharge).getTime() : 0;
          return dateA - dateB;
        });
      case "category":
        return [...dialogState.subscriptions].sort(
          (a, b) => Number(b.avgMonthlyAmount || 0) - Number(a.avgMonthlyAmount || 0)
        );
      default:
        return dialogState.subscriptions;
    }
  };

  const getTotal = () => {
    const subs = dialogState.subscriptions;
    switch (dialogState.type) {
      case "monthly":
        return subs.reduce((sum, sub) => sum + Number(sub.avgMonthlyAmount || 0), 0);
      case "yearly":
        return subs.reduce((sum, sub) => sum + Number(sub.totalYearlyAmount || 0), 0);
      case "upcoming":
        return dialogState.total;
      case "category":
        return dialogState.total;
      default:
        return null;
    }
  };

  const sortedSubscriptions = getSortedSubscriptions();
  const total = getTotal();

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className={`${styles.dialogContent} ${className || ""}`}>
        <DialogHeader>
          <DialogTitle>{getDialogTitle()}</DialogTitle>
          <DialogDescription>{getDialogDescription()}</DialogDescription>
        </DialogHeader>

        <div className={styles.subscriptionList}>
          {sortedSubscriptions.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No subscriptions found</p>
            </div>
          ) : (
            sortedSubscriptions.map((sub) => {
              const isUrgent = dialogState.type === "upcoming" && isWithin7Days(sub.nextExpectedCharge);
              
              return (
                <div
                  key={sub.id}
                  className={`${styles.subscriptionRow} ${isUrgent ? styles.urgent : ""}`}
                >
                  <div className={styles.subscriptionInfo}>
                    <SubscriptionIcon
                      name={sub.name}
                      iconUrl={sub.iconUrl}
                      domain={sub.domain}
                      category={sub.category}
                      size={32}
                    />
                    <div className={styles.subscriptionDetails}>
                      <div className={styles.subscriptionName}>{sub.name}</div>
                      <div className={styles.subscriptionMeta}>
                        {dialogState.type === "active" && (
                          <>
                            <span className={styles.categoryBadge}>
                              {getCategoryLabel(sub.category)}
                            </span>
                            <span className={styles.frequencyBadge}>
                              {getBillingFrequencyLabel(sub.billingFrequency)}
                            </span>
                          </>
                        )}
                        {dialogState.type === "upcoming" && (
                          <>
                            <span className={styles.dateText}>
                              {formatDate(sub.nextExpectedCharge)}
                            </span>
                            {isUrgent && (
                              <span className={styles.urgentBadge}>
                                <AlertCircle size={14} />
                                Due Soon
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className={styles.subscriptionAmount}>
                    {dialogState.type === "monthly" && formatCurrency(sub.avgMonthlyAmount)}
                    {dialogState.type === "yearly" && formatCurrency(sub.totalYearlyAmount)}
                    {dialogState.type === "category" && formatCurrency(sub.avgMonthlyAmount)}
                    {dialogState.type === "upcoming" && formatCurrency(sub.avgMonthlyAmount)}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {total !== null && (
          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>Total</span>
            <span className={styles.totalAmount}>{formatCurrency(total)}</span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};