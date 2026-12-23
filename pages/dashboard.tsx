import React, { useState } from "react";
import {
  CalendarDays,
  PieChart,
} from "lucide-react";
import { useAuth } from "../helpers/useAuth";
import { useDemoMode } from "../helpers/useDemoMode";
import { useDashboardSummary } from "../helpers/dashboardHooks";
import { UpcomingChargesAlert } from "../components/UpcomingChargesAlert";
import { useSubscriptions, useUpdateSubscription, useDeleteSubscription } from "../helpers/subscriptionHooks";
import { Skeleton } from "../components/Skeleton";
import { Button } from "../components/Button";
import { CategorySpendingChart } from "../components/CategorySpendingChart";
import { SpendingBreakdownCard } from "../components/SpendingBreakdownCard";
import { BudgetCard } from "../components/BudgetCard";
import { InsightsCard } from "../components/InsightsCard";
import { PlanGate } from "../components/PlanGate";
import { ExportDialog } from "../components/ExportDialog";
import { ThemeModeSwitch } from "../components/ThemeModeSwitch";
import { SubscriptionList } from "../components/SubscriptionList";
import { SubscriptionListDialog } from "../components/SubscriptionListDialog";
import { Link } from "react-router-dom";
import styles from "./dashboard.module.css";

type DialogState =
  | { type: "monthly" }
  | { type: "yearly" }
  | { type: "active" }
  | { type: "upcoming" }
  | { type: "category"; category: string }
  | null;

export default function DashboardPage() {
  const { authState } = useAuth();
  const { isDemoMode } = useDemoMode();
  const { data: summary, isFetching: isSummaryLoading } = useDashboardSummary();
  const { data: subscriptionsData, isFetching: isSubsLoading } = useSubscriptions();
  const { mutate: updateSubscription } = useUpdateSubscription();
  const { mutate: deleteSubscription } = useDeleteSubscription();
  const [dialogState, setDialogState] = useState<DialogState>(null);

  const user = authState.type === "authenticated" ? authState.user : null;

  const handleToggleActive = (id: number, currentStatus: string) => {
    updateSubscription({
      id,
      status: currentStatus === "active" ? "paused" : "active",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this subscription?")) {
      deleteSubscription(id);
    }
  };

  const formatCurrency = (amount: number | string | null) => {
    if (amount === null) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(amount));
  };

  if (isSummaryLoading || isSubsLoading) {
    return <DashboardSkeleton />;
  }

  const hasCategories = summary?.topCategories && summary.topCategories.length > 0;
  const activeSubscriptions =
    subscriptionsData?.subscriptions.filter((sub) => sub.status === "active") ||
    [];

  const getDialogData = () => {
    if (!dialogState) return null;

    switch (dialogState.type) {
      case "monthly":
        return {
          type: "monthly" as const,
          subscriptions: activeSubscriptions,
        };
      case "yearly":
        return {
          type: "yearly" as const,
          subscriptions: activeSubscriptions,
        };
      case "active":
        return {
          type: "active" as const,
          subscriptions: activeSubscriptions,
        };
      case "upcoming":
        return {
          type: "upcoming" as const,
          subscriptions: summary?.upcomingCharges || [],
          total: (summary?.upcomingCharges || []).reduce(
            (sum, sub) => sum + Number(sub.avgMonthlyAmount || 0),
            0
          ),
        };
      case "category": {
        const categorySubs = activeSubscriptions.filter(
          sub => sub.category === dialogState.category
        );
        const total = categorySubs.reduce(
          (sum, sub) => sum + Number(sub.avgMonthlyAmount || 0),
          0
        );
        return {
          type: "category" as const,
          subscriptions: categorySubs,
          category: dialogState.category,
          total,
        };
      }
    }
  };

  const handleCategoryClick = (category: string) => {
    setDialogState({ type: "category", category });
  };

  return (
    <div className={styles.container}>
      {isDemoMode && (
        <div className={styles.demoBanner}>
          <span className={styles.demoBannerText}>
            🎭 You're viewing a demo with sample data
          </span>
          <Button size="sm" asChild variant="primary">
            <Link to="/login">Sign Up Free</Link>
          </Button>
        </div>
      )}

      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            {isDemoMode
              ? "Welcome to the Demo"
              : `Welcome back, ${user?.displayName?.split(" ")[0]}`}
          </h1>
          <p className={styles.subtitle}>
            {isDemoMode
              ? "Explore all features with sample data"
              : "Here's your financial overview"}
          </p>
        </div>
        <div className={styles.headerActions}>
          <ThemeModeSwitch />
          <Button asChild>
            <Link to="/subscriptions">
              Add Subscription
            </Link>
          </Button>
          <ExportDialog />
        </div>
      </div>

      <UpcomingChargesAlert />

      <div className={styles.statsGrid}>
        <div
          className={`${styles.statCard} ${styles.clickable}`}
          onClick={() => setDialogState({ type: "monthly" })}
        >
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Monthly Spend</span>
            <div className={styles.statIconWrapper}>
              <CalendarDays size={20} className={styles.statIcon} />
            </div>
          </div>
          <div className={styles.statValue}>
            {formatCurrency(summary?.totalMonthlySpend || 0)}
          </div>
          <div className={styles.statTrend}>
            Recurring monthly expenses
          </div>
        </div>
        <div
          className={`${styles.statCard} ${styles.clickable}`}
          onClick={() => setDialogState({ type: "yearly" })}
        >
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Yearly Projection</span>
            <div className={styles.statIconWrapper}>
              <PieChart size={20} className={styles.statIcon} />
            </div>
          </div>
          <div className={styles.statValue}>
            {formatCurrency(summary?.totalYearlySpend || 0)}
          </div>
          <div className={styles.statTrend}>
            Estimated annual total
          </div>
        </div>
        <div
          className={`${styles.statCard} ${styles.clickable}`}
          onClick={() => setDialogState({ type: "active" })}
        >
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Active Subscriptions</span>
            <div className={styles.statIconWrapper}>
              <CalendarDays size={20} className={styles.statIcon} />
            </div>
          </div>
          <div className={styles.statValue}>
            {summary?.subscriptionCount || 0}
          </div>
          <div className={styles.statTrend}>
            Currently active services
          </div>
        </div>
        <div
          className={`${styles.statCard} ${styles.clickable}`}
          onClick={() => setDialogState({ type: "upcoming" })}
        >
          <div className={styles.statHeader}>
            <span className={styles.statLabel}>Upcoming Charges</span>
            <div className={styles.statIconWrapper}>
              <CalendarDays size={20} className={styles.statIcon} />
            </div>
          </div>
          <div className={styles.statValue}>
            {summary?.upcomingCharges?.length || 0}
          </div>
          <div className={styles.statTrend}>
            Next 30 days
          </div>
        </div>
      </div>

      <div className={styles.overviewGrid}>
        <BudgetCard 
          totalMonthlySpend={summary?.totalMonthlySpend || 0} 
          topCategories={summary?.topCategories}
        />
        <PlanGate
          feature="insights"
          title="Unlock Your Health Score"
          description="See your Subscription Health Score, budget breakdown, and savings recommendations on the Pro plan."
        >
          <InsightsCard />
        </PlanGate>
      </div>

      {hasCategories && (
        <div className={styles.chartsGrid}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeaderContent}>
                <PieChart size={20} className={styles.sectionIcon} />
                <h2 className={styles.sectionTitle}>Category Breakdown</h2>
              </div>
            </div>
            <div className={styles.chartContainer}>
              <CategorySpendingChart
                data={summary.topCategories}
                onCategoryClick={handleCategoryClick}
              />
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <div className={styles.sectionHeaderContent}>
                <PieChart size={20} className={styles.sectionIcon} />
                <h2 className={styles.sectionTitle}>Spending Details</h2>
              </div>
            </div>
            <div className={styles.breakdownContainer}>
              <SpendingBreakdownCard
                data={summary.topCategories}
                onCategoryClick={handleCategoryClick}
              />
            </div>
          </div>
        </div>
      )}

      <SubscriptionList
        subscriptions={subscriptionsData?.subscriptions || []}
        onToggleActive={handleToggleActive}
        onDelete={handleDelete}
      />

      <SubscriptionListDialog
        dialogState={getDialogData()}
        onClose={() => setDialogState(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Skeleton style={{ width: "200px", height: "2rem", marginBottom: "0.5rem" }} />
          <Skeleton style={{ width: "300px", height: "1rem" }} />
        </div>
        <div className={styles.headerActions}>
          <Skeleton style={{ width: "140px", height: "2.5rem" }} />
          <Skeleton style={{ width: "180px", height: "2.5rem" }} />
        </div>
      </div>
      <div className={styles.statsGrid}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={styles.statCard}>
            <Skeleton style={{ width: "100px", height: "1rem", marginBottom: "1rem" }} />
            <Skeleton style={{ width: "120px", height: "2rem", marginBottom: "0.5rem" }} />
            <Skeleton style={{ width: "140px", height: "0.875rem" }} />
          </div>
        ))}
      </div>
      <div className={styles.overviewGrid}>
        <Skeleton style={{ width: "100%", height: "200px" }} />
        <Skeleton style={{ width: "100%", height: "200px" }} />
      </div>
      <div className={styles.chartsGrid}>
        <div className={styles.section}>
          <Skeleton style={{ width: "100%", height: "300px" }} />
        </div>
        <div className={styles.section}>
          <Skeleton style={{ width: "100%", height: "300px" }} />
        </div>
      </div>
      <div className={styles.section}>
        <Skeleton style={{ width: "100%", height: "400px" }} />
      </div>
    </div>
  );
}