import React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { SubscriptionIcon } from "./SubscriptionIcon";
import { Badge } from "./Badge";
import { Button } from "./Button";
import { Selectable } from "kysely";
import { Subscriptions } from "../helpers/schema";
import { formatDateOnly } from "../helpers/dateUtils";
import styles from "./SubscriptionCardCompact.module.css";

interface SubscriptionCardCompactProps {
  subscription: Selectable<Subscriptions>;
  children?: Selectable<Subscriptions>[];
  onEdit: (subscription: Selectable<Subscriptions>) => void;
  onDelete: (id: number) => void;
  className?: string;
}

export const SubscriptionCardCompact: React.FC<SubscriptionCardCompactProps> = ({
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
    <div 
      className={`${styles.card} ${className || ""}`}
      onClick={() => onEdit(subscription)}
    >
      <div className={styles.actions}>
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.editButton}
          onClick={(e) => {
            e.stopPropagation();
            onEdit(subscription);
          }}
          title="Edit"
        >
          <Pencil size={14} />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          className={styles.deleteButton}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(subscription.id);
          }}
          title="Delete"
        >
          <Trash2 size={14} />
        </Button>
      </div>

      <SubscriptionIcon
        name={subscription.name}
        iconUrl={subscription.iconUrl}
        domain={subscription.domain}
        category={subscription.category}
        size={32}
        className={styles.icon}
      />
      <div className={styles.content}>
        <h4 className={styles.name}>{subscription.name}</h4>
        <div className={styles.amount}>{formatCurrency(displayAmount)}</div>
        {subscription.status === "cancelled" && subscription.cancelledAt && (
          <div className={styles.cancelledDate}>
            Cancelled: {formatDateOnly(subscription.cancelledAt)}
          </div>
        )}
      </div>
      {subscription.status === "paused" && <Badge variant="warning" className={styles.badge}>Paused</Badge>}
      {subscription.status === "cancelled" && <Badge variant="destructive" className={styles.badge}>Cancelled</Badge>}
    </div>
  );
};