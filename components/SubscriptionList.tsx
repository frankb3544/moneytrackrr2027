import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  MoreHorizontal,
  PauseCircle,
  PlayCircle,
  Pencil,
  Trash2,
  Calendar,
  Plus,
  Activity,
  AlertCircle
} from "lucide-react";
import { format, isAfter, isBefore, addDays } from "date-fns";
import { Button } from "./Button";
import { Badge } from "./Badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./DropdownMenu";
import { Tabs, TabsList, TabsTrigger } from "./Tabs";
import { SubscriptionIcon } from "./SubscriptionIcon";
import { SubscriptionItem } from "../endpoints/subscriptions/list_GET.schema";
import styles from "./SubscriptionList.module.css";

interface SubscriptionListProps {
  subscriptions: SubscriptionItem[];
  onToggleActive: (id: number, currentStatus: string) => void;
  onDelete: (id: number) => void;
}

export const SubscriptionList = ({
  subscriptions,
  onToggleActive,
  onDelete,
}: SubscriptionListProps) => {
  const [filter, setFilter] = useState<"all" | "upcoming">("all");

  const formatCurrency = (amount: number | string | null) => {
    if (amount === null) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));
  };

  const isChargingSoon = (date: Date | null) => {
    if (!date) return false;
    const today = new Date();
    const next7Days = addDays(today, 7);
    return isAfter(date, today) && isBefore(date, next7Days);
  };

  const filteredSubscriptions = useMemo(() => {
    let result = [...subscriptions];

    if (filter === "upcoming") {
      const today = new Date();
      const next30Days = addDays(today, 30);
      
      result = result.filter(sub => {
        if (!sub.nextExpectedCharge) return false;
        return isAfter(sub.nextExpectedCharge, today) && isBefore(sub.nextExpectedCharge, next30Days);
      });

      // Sort by next charge date for upcoming view
      result.sort((a, b) => {
        if (!a.nextExpectedCharge) return 1;
        if (!b.nextExpectedCharge) return -1;
        return new Date(a.nextExpectedCharge).getTime() - new Date(b.nextExpectedCharge).getTime();
      });
    }

    // Default sort for "all" could be name or created_at, but we'll stick to original order or basic name sort if needed.
    // Assuming the incoming list is already somewhat sorted or we keep it as is.
    
    return result;
  }, [subscriptions, filter]);

  if (subscriptions.length === 0) {
    return (
      <div className={styles.emptyState}>
        <div className={styles.emptyIcon}>
          <Activity size={48} />
        </div>
        <h3>No subscriptions yet</h3>
        <p>Add your first subscription to start tracking your recurring expenses.</p>
        <Button asChild className={styles.emptyButton}>
          <Link to="/subscriptions">
            <Plus size={16} />
            Add Subscription
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Activity size={20} className={styles.headerIcon} />
          <h2 className={styles.title}>Your Subscriptions</h2>
        </div>
        <div className={styles.headerActions}>
          <Tabs value={filter} onValueChange={(v) => setFilter(v as "all" | "upcoming")}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="upcoming">Upcoming (30d)</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" size="sm" asChild className={styles.viewAllBtn}>
            <Link to="/subscriptions">View Full Page</Link>
          </Button>
        </div>
      </div>

      {filteredSubscriptions.length === 0 ? (
        <div className={styles.emptyTabState}>
          <p>No subscriptions found for this filter.</p>
        </div>
      ) : (
        <>
          {/* Desktop Table View */}
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Frequency</th>
                  <th className={styles.textRight}>Amount</th>
                  <th>Status</th>
                  <th className={styles.textRight}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubscriptions.slice(0, 10).map((sub) => {
                  const chargingSoon = isChargingSoon(sub.nextExpectedCharge);
                  return (
                    <tr key={sub.id} className={chargingSoon ? styles.rowHighlight : ''}>
                      <td className={styles.nameCell}>
                        <SubscriptionIcon
                          name={sub.name}
                          category={sub.category}
                          domain={sub.domain}
                          size={32}
                          className={styles.subIcon}
                        />
                        <div>
                          <div className={styles.subName}>
                            {sub.name}
                            {chargingSoon && (
                              <span className={styles.soonBadge} title="Charging within 7 days">
                                <AlertCircle size={12} /> Soon
                              </span>
                            )}
                          </div>
                          {sub.nextExpectedCharge && (
                            <div className={`${styles.subDate} ${chargingSoon ? styles.textWarning : ''}`}>
                              Next: {format(sub.nextExpectedCharge, "MMM d")}
                            </div>
                          )}
                        </div>
                      </td>
                      <td>
                        <Badge variant="secondary" className={styles.categoryBadge}>
                          {sub.category}
                        </Badge>
                      </td>
                      <td className={styles.capitalize}>{sub.billingFrequency}</td>
                      <td className={`${styles.textRight} ${styles.amount}`}>
                        {formatCurrency(sub.avgMonthlyAmount)}
                      </td>
                      <td>
                        <Badge
                          variant={sub.status === 'active' ? "success" : "secondary"}
                          className={styles.statusBadge}
                        >
                          {sub.status === 'active' ? "Active" : "Paused"}
                        </Badge>
                      </td>
                      <td className={styles.textRight}>
                        <ActionMenu 
                          sub={sub} 
                          onToggleActive={onToggleActive} 
                          onDelete={onDelete} 
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card View */}
          <div className={styles.mobileList}>
            {filteredSubscriptions.slice(0, 10).map((sub) => {
              const chargingSoon = isChargingSoon(sub.nextExpectedCharge);
              return (
                <div key={sub.id} className={`${styles.mobileCard} ${chargingSoon ? styles.cardHighlight : ''}`}>
                  <div className={styles.cardHeader}>
                    <div className={styles.cardHeaderMain}>
                      <SubscriptionIcon
                        name={sub.name}
                        category={sub.category}
                        domain={sub.domain}
                        size={40}
                        className={styles.subIcon}
                      />
                      <div className={styles.cardTitleBlock}>
                        <div className={styles.cardTitle}>
                          {sub.name}
                          {chargingSoon && (
                            <span className={styles.soonBadge} title="Charging within 7 days">
                              <AlertCircle size={12} />
                            </span>
                          )}
                        </div>
                        <div className={styles.cardSubtitle}>
                          {sub.category} • {sub.billingFrequency}
                        </div>
                      </div>
                    </div>
                    <ActionMenu 
                      sub={sub} 
                      onToggleActive={onToggleActive} 
                      onDelete={onDelete} 
                    />
                  </div>
                  
                  <div className={styles.cardDetails}>
                    <div className={styles.cardDetailItem}>
                      <span className={styles.cardLabel}>Next Charge</span>
                      <span className={`${styles.cardValue} ${chargingSoon ? styles.textWarning : ''}`}>
                        {sub.nextExpectedCharge 
                          ? format(sub.nextExpectedCharge, "MMM d, yyyy") 
                          : "-"}
                      </span>
                    </div>
                    <div className={styles.cardDetailItem}>
                      <span className={styles.cardLabel}>Amount</span>
                      <span className={`${styles.cardValue} ${styles.amount}`}>
                        {formatCurrency(sub.avgMonthlyAmount)}
                      </span>
                    </div>
                    <div className={styles.cardDetailItem}>
                      <span className={styles.cardLabel}>Status</span>
                      <Badge
                        variant={sub.status === 'active' ? "success" : "secondary"}
                        className={styles.statusBadgeSmall}
                      >
                        {sub.status === 'active' ? "Active" : "Paused"}
                      </Badge>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
      
      {filteredSubscriptions.length > 10 && (
         <div className={styles.footer}>
            <Button variant="ghost" asChild className={styles.showMoreBtn}>
              <Link to="/subscriptions">Show all subscriptions</Link>
            </Button>
         </div>
      )}
    </div>
  );
};

const ActionMenu = ({ 
  sub, 
  onToggleActive, 
  onDelete 
}: { 
  sub: SubscriptionItem, 
  onToggleActive: (id: number, currentStatus: string) => void,
  onDelete: (id: number) => void
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" size="icon-sm">
        <MoreHorizontal size={16} />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem
        onClick={() => onToggleActive(sub.id, sub.status)}
      >
        {sub.status === 'active' ? (
          <>
            <PauseCircle size={16} className={styles.menuIcon} />
            Pause Subscription
          </>
        ) : (
          <>
            <PlayCircle size={16} className={styles.menuIcon} />
            Resume Subscription
          </>
        )}
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/subscriptions">
          <Pencil size={16} className={styles.menuIcon} />
          Edit Details
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => onDelete(sub.id)}
        className={styles.deleteMenuItem}
      >
        <Trash2 size={16} className={styles.menuIcon} />
        Delete
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);