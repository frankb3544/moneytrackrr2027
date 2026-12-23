import React from "react";
import {
  Pencil,
  Trash2,
} from "lucide-react";
import { SubscriptionIcon } from "./SubscriptionIcon";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { Selectable } from "kysely";
import { Subscriptions } from "../helpers/schema";
import { formatDateOnly } from "../helpers/dateUtils";
import styles from "./SubscriptionTableView.module.css";

interface SubscriptionTableViewProps {
  subscriptions: Selectable<Subscriptions>[];
  childrenMap: Map<number, Selectable<Subscriptions>[]>;
  onEdit: (subscription: Selectable<Subscriptions>) => void;
  onDelete: (id: number) => void;
  className?: string;
}

export const SubscriptionTableView: React.FC<SubscriptionTableViewProps> = ({
  subscriptions,
  childrenMap,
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

  const calculateTotal = (subscription: Selectable<Subscriptions>) => {
    const parentAmount = Number(subscription.avgMonthlyAmount) || 0;
    const children = childrenMap.get(subscription.id) || [];
    const childrenTotal = children.reduce((sum, child) => {
      return sum + (Number(child.avgMonthlyAmount) || 0);
    }, 0);
    return parentAmount + childrenTotal;
  };

  return (
    <div className={`${styles.tableContainer} ${className || ""}`}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.thName}>Name</th>
            <th className={styles.thCategory}>Category</th>
            <th className={styles.thAmount}>Amount</th>
            <th className={styles.thFrequency}>Frequency</th>
            <th className={styles.thStatus}>Status</th>
            <th className={styles.thNextCharge}>Next Charge</th>
            <th className={styles.thActions}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {subscriptions.map((subscription) => {
            const children = childrenMap.get(subscription.id) || [];
            const hasChildren = children.length > 0;
            const displayAmount = hasChildren ? calculateTotal(subscription) : Number(subscription.avgMonthlyAmount) || 0;

            return (
              <tr key={subscription.id} className={styles.row}>
                <td className={styles.tdName}>
                  <div className={styles.nameCell}>
                    <SubscriptionIcon
                      name={subscription.name}
                      iconUrl={subscription.iconUrl}
                      domain={subscription.domain}
                      category={subscription.category}
                      size={32}
                      className={styles.icon}
                    />
                    <div>
                      <div className={styles.name}>{subscription.name}</div>
                      {hasChildren && (
                        <div className={styles.subText}>
                          {children.length} item{children.length > 1 ? 's' : ''}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className={`${styles.tdCategory} ${styles.capitalize}`}>
                  {subscription.category}
                </td>
                <td className={styles.tdAmount}>
                  {formatCurrency(displayAmount)}
                </td>
                <td className={`${styles.tdFrequency} ${styles.capitalize}`}>
                  {subscription.billingFrequency}
                </td>
                <td className={styles.tdStatus}>
                  <div className={styles.statusCell}>
                    {subscription.status === "active" && (
                      <Badge variant="secondary">Active</Badge>
                    )}
                    {subscription.status === "paused" && (
                      <Badge variant="warning">Paused</Badge>
                    )}
                    {subscription.status === "cancelled" && (
                      <>
                        <Badge variant="destructive">Cancelled</Badge>
                        {subscription.cancelledAt && (
                          <div className={styles.cancelledDate}>
                            {formatDateOnly(subscription.cancelledAt)}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </td>
                <td className={styles.tdNextCharge}>
                  {subscription.nextExpectedCharge
                    ? formatDateOnly(subscription.nextExpectedCharge)
                    : "-"}
                </td>
                <td className={styles.tdActions}>
                  <div className={styles.actionsContainer}>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(subscription)}
                      title="Edit"
                    >
                      <Pencil size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(subscription.id)}
                      className={styles.deleteButton}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};