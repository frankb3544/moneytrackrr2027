import React from "react";
import {
  Pencil,
  Trash2,
  Calendar as CalendarIcon,
  CreditCard,
} from "lucide-react";
import { SubscriptionIcon } from "./SubscriptionIcon";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { Selectable } from "kysely";
import { Subscriptions } from "../helpers/schema";
import { formatDateOnly } from "../helpers/dateUtils";
import styles from "./SubscriptionCardList.module.css";

interface SubscriptionCardListProps {
  subscription: Selectable<Subscriptions>;
  children?: Selectable<Subscriptions>[];
  onEdit: (subscription: Selectable<Subscriptions>) => void;
  onDelete: (id: number) => void;
  className?: string;
}

export const SubscriptionCardList: React.FC<SubscriptionCardListProps> = ({
  subscription,
  children = [],
  onEdit,
  onDelete,
  className,
}) => {
  const formatCurrency = (amount: number | string | null) => {
    if (amount === null) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));
  };

  const calculateTotal = () => {
    const parentAmount = Number(subscription.avgMonthlyAmount) || 0;
    const childrenTotal = children.reduce((sum, child) => {
      return sum + (Number(child.avgMonthlyAmount) || 0);
    }, 0);
    return parentAmount + childrenTotal;
  };

  const hasChildren = children.length > 0;
  const displayAmount = hasChildren ? calculateTotal() : Number(subscription.avgMonthlyAmount) || 0;

  return (
    <div className={`${styles.card} ${className || ""}`}>
      <div className={styles.iconSection}>
        <SubscriptionIcon
          name={subscription.name}
          iconUrl={subscription.iconUrl}
          domain={subscription.domain}
          category={subscription.category}
          size={56}
          className={styles.icon}
        />
      </div>

      <div className={styles.mainContent}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{subscription.name}</h3>
          <div className={styles.badges}>
            <Badge variant="secondary" className={styles.capitalize}>
              {subscription.category}
            </Badge>
            {subscription.status === "paused" && <Badge variant="warning">Paused</Badge>}
            {subscription.status === "cancelled" && <Badge variant="destructive">Cancelled</Badge>}
          </div>
        </div>

        <div className={styles.detailsGrid}>
          <div className={styles.detailItem}>
            <span className={styles.detailLabel}>Amount</span>
            <span className={styles.detailValue}>{formatCurrency(displayAmount)}/mo</span>
          </div>
          <div className={styles.detailItem}>
            <CreditCard size={14} className={styles.detailIcon} />
            <span className={styles.capitalize}>{subscription.billingFrequency}</span>
          </div>
          {subscription.nextExpectedCharge && (
            <div className={styles.detailItem}>
              <CalendarIcon size={14} className={styles.detailIcon} />
              <span>
                Next: {formatDateOnly(subscription.nextExpectedCharge)}
              </span>
            </div>
          )}
          {subscription.status === "cancelled" && subscription.cancelledAt && (
            <div className={styles.detailItem}>
              <span className={styles.cancelledLabel}>Cancelled:</span>
              <span className={styles.cancelledValue}>
                {formatDateOnly(subscription.cancelledAt)}
              </span>
            </div>
          )}
        </div>

        {hasChildren && (
          <div className={styles.subItems}>
            <span className={styles.subItemsLabel}>Includes {children.length} item{children.length > 1 ? 's' : ''}</span>
          </div>
        )}

        {subscription.notes && (
          <div className={styles.notes}>
            <span className={styles.notesLabel}>Notes:</span>
            <span className={styles.notesText}>{subscription.notes}</span>
          </div>
        )}
      </div>

      <div className={styles.actions}>
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.editButton}
          onClick={() => onEdit(subscription)}
          title="Edit"
        >
          <Pencil size={16} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.deleteButton}
          onClick={() => onDelete(subscription.id)}
          title="Delete"
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
};