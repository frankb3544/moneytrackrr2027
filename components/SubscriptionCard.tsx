import React, { useState } from "react";
import {
  Pencil,
  Trash2,
  Calendar as CalendarIcon,
  CreditCard,
  Plus,
  X,
} from "lucide-react";
import { SubscriptionIcon } from "./SubscriptionIcon";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { SubscriptionInlineAddForm } from "./SubscriptionInlineAddForm";
import { Selectable } from "kysely";
import { Subscriptions } from "../helpers/schema";
import { formatDateOnly } from "../helpers/dateUtils";
import styles from "./SubscriptionCard.module.css";

interface SubscriptionCardProps {
  subscription: Selectable<Subscriptions>;
  children?: Selectable<Subscriptions>[];
  onEdit: (subscription: Selectable<Subscriptions>) => void;
  onDelete: (id: number) => void;
  onAddChild?: (parentId: number, name: string, amount: number) => Promise<void>;
  onDeleteChild?: (id: number) => void;
  className?: string;
}

const MAX_SUB_ITEMS = 3; // Max sub-items per subscription

export const SubscriptionCard: React.FC<SubscriptionCardProps> = ({
  subscription,
  children = [],
  onEdit,
  onDelete,
  onAddChild,
  onDeleteChild,
  className,
}) => {
  const [isAddingChild, setIsAddingChild] = useState(false);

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
  const canAddChild = children.length < MAX_SUB_ITEMS;
  const totalAmount = hasChildren ? calculateTotal() : null;

  const handleSaveChild = async (name: string, amount: number) => {
    if (onAddChild) {
      await onAddChild(subscription.id, name, amount);
      setIsAddingChild(false);
    }
  };

  return (
    <div className={`${styles.card} ${className || ""}`}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitleRow}>
          <div className={styles.cardTitleGroup}>
            <SubscriptionIcon
              name={subscription.name}
              iconUrl={subscription.iconUrl}
              domain={subscription.domain}
              category={subscription.category}
              size={48}
              className={styles.icon}
            />
            <h3 className={styles.cardTitle}>
              {subscription.name}
            </h3>
          </div>
          <div className={styles.cardActions}>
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
        <div className={styles.badges}>
          <Badge variant="secondary" className={styles.capitalize}>
            {subscription.category}
          </Badge>
          {subscription.status === "paused" && <Badge variant="warning">Paused</Badge>}
          {subscription.status === "cancelled" && <Badge variant="destructive">Cancelled</Badge>}
        </div>
        {subscription.status === "cancelled" && subscription.cancelledAt && (
          <div className={styles.cancelledDate}>
            Cancelled: {formatDateOnly(subscription.cancelledAt)}
          </div>
        )}
      </div>

      <div className={styles.cardBody}>
        <div className={styles.amountRow}>
          <span className={styles.amountLabel}>Monthly Avg</span>
          <span className={styles.amountValue}>
            {formatCurrency(subscription.avgMonthlyAmount)}
          </span>
        </div>

        <div className={styles.detailRow}>
          <div className={styles.detailItem}>
            <CreditCard size={14} className={styles.detailIcon} />
            <span className={styles.capitalize}>{subscription.billingFrequency}</span>
          </div>
          {subscription.nextExpectedCharge && (
            <div className={styles.detailItem}>
              <CalendarIcon size={14} className={styles.detailIcon} />
              <span>
                {formatDateOnly(subscription.nextExpectedCharge)}
              </span>
            </div>
          )}
        </div>

        {(hasChildren || canAddChild) && (
          <>
            <div className={styles.separator} />
            <div className={styles.subItemsSection}>
              {children.map((child) => (
                <div key={child.id} className={styles.subItem}>
                  <div className={styles.subItemContent}>
                    <span className={styles.subItemBullet}>•</span>
                    <span className={styles.subItemName}>{child.name}</span>
                  </div>
                  <div className={styles.subItemActions}>
                    <span className={styles.subItemAmount}>
                      {formatCurrency(child.avgMonthlyAmount)}
                    </span>
                    {onDeleteChild && (
                      <button
                        className={styles.childDeleteButton}
                        onClick={() => onDeleteChild(child.id)}
                        title="Delete"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              {isAddingChild ? (
                <SubscriptionInlineAddForm
                  onSave={handleSaveChild}
                  onCancel={() => setIsAddingChild(false)}
                />
              ) : (
                canAddChild && onAddChild && (
                  <button
                    className={styles.addItemButton}
                    onClick={() => setIsAddingChild(true)}
                  >
                    <Plus size={14} />
                    <span>Add item</span>
                  </button>
                )
              )}
            </div>
          </>
        )}

        {totalAmount !== null && (
          <>
            <div className={styles.separator} />
            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Total</span>
              <span className={styles.totalValue}>
                {formatCurrency(totalAmount)}/mo
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};