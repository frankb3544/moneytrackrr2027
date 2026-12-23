import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Lightbulb, Edit2 } from "lucide-react";
import { useBudget, useUpdateBudget } from "../helpers/budgetHooks";
import { Button } from "./Button";
import { Input } from "./Input";
import { Skeleton } from "./Skeleton";
import { CircularBudgetGauge } from "./CircularBudgetGauge";
import { BudgetBreakdownBar } from "./BudgetBreakdownBar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "./Dialog";
import styles from "./BudgetCard.module.css";

export interface CategoryData {
  category: string;
  amount: number;
}

interface BudgetCardProps {
  totalMonthlySpend: number;
  topCategories?: CategoryData[];
  className?: string;
}

export const BudgetCard: React.FC<BudgetCardProps> = ({
  totalMonthlySpend,
  topCategories = [],
  className,
}) => {
  const { data: budgetData, isFetching } = useBudget();
  const { mutate: updateBudget, isPending: isUpdating } = useUpdateBudget();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState(false);
  const [editAmount, setEditAmount] = useState<string>("");

  useEffect(() => {
    if (budgetData?.monthlyBudget) {
      setEditAmount(budgetData.monthlyBudget.toString());
    }
  }, [budgetData]);

  const handleSaveBudget = () => {
    const amount = parseFloat(editAmount);
    if (!isNaN(amount) && amount > 0) {
      updateBudget(
        {
          monthlyBudget: amount,
          budgetAlertThreshold: budgetData?.budgetAlertThreshold ?? 80,
        },
        {
          onSuccess: () => setIsDialogOpen(false),
        }
      );
    }
  };

  if (isFetching) {
    return (
      <div className={`${styles.card} ${className || ""}`}>
        <div className={styles.header}>
          <Skeleton style={{ width: "150px", height: "1.5rem" }} />
        </div>
        <div className={styles.gaugeSection}>
          <Skeleton
            style={{
              width: "140px",
              height: "140px",
              borderRadius: "50%",
            }}
          />
        </div>
        <div className={styles.content}>
          <Skeleton style={{ width: "100%", height: "4rem" }} />
          <Skeleton style={{ width: "100%", height: "4rem" }} />
        </div>
      </div>
    );
  }

  const monthlyBudget = budgetData?.monthlyBudget || 0;
  const hasBudget = monthlyBudget > 0;
  const percentage = hasBudget
    ? (totalMonthlySpend / monthlyBudget) * 100
    : 0;

  const now = new Date();
  const currentDay = now.getDate();
  const daysInMonth = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0
  ).getDate();
  const daysRemaining = daysInMonth - currentDay;

  const remainingBudget = monthlyBudget - totalMonthlySpend;
  const averageDailySpend = totalMonthlySpend / Math.max(currentDay, 1);
  const targetDailySpend = monthlyBudget / daysInMonth;
  const isOnTrack = averageDailySpend <= targetDailySpend;

  // Format category name for display
  const formatCategory = (cat: string) => {
    return cat
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Insight generation
  let insightTitle = "";
  let insightDescription = "";
  let showActionItems = false;

  if (!hasBudget) {
    // Empty state
    return (
      <div className={`${styles.card} ${className || ""}`}>
        <div className={styles.header}>
          <h3 className={styles.title}>Monthly Budget</h3>
        </div>
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Edit2 size={24} />
          </div>
          <p className={styles.emptyTitle}>Set Your Budget</p>
          <p className={styles.emptyText}>
            Track your spending by setting a monthly budget. We'll help you
            stay on track and identify savings opportunities.
          </p>
          <Button onClick={() => setIsDialogOpen(true)}>Set Budget</Button>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Monthly Budget</DialogTitle>
              <DialogDescription>
                Enter your target monthly spending limit for subscriptions.
              </DialogDescription>
            </DialogHeader>
            <div className={styles.inputContainer}>
              <label htmlFor="budget-amount" className={styles.label}>
                Monthly Limit ($)
              </label>
              <Input
                id="budget-amount"
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                placeholder="e.g. 100"
                autoFocus
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Cancel</Button>
              </DialogClose>
              <Button onClick={handleSaveBudget} disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save Budget"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  if (percentage > 100) {
    insightTitle = "Budget Exceeded";
    insightDescription = `You're $${Math.abs(remainingBudget).toFixed(
      0
    )} over budget this month. Consider pausing or canceling non-essential subscriptions to get back on track.`;
    showActionItems = true;
  } else if (percentage >= 80) {
    insightTitle = "Approaching Limit";
    insightDescription = `You've used ${Math.round(
      percentage
    )}% of your budget with ${daysRemaining} days left. Review your top spending categories to avoid going over.`;
    showActionItems = true;
  } else if (percentage >= 60) {
    insightTitle = "Stay Vigilant";
    insightDescription = `You're ${Math.round(
      percentage
    )}% through your budget. Keep an eye on upcoming charges to stay on track.`;
  } else {
    insightTitle = "Great Job!";
    insightDescription = `You're on track with $${remainingBudget.toFixed(
      0
    )} remaining. ${daysRemaining} days left in the month.`;
  }

  return (
    <div className={`${styles.card} ${className || ""}`}>
      <div className={styles.header}>
        <h3 className={styles.title}>Monthly Budget</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon-sm">
              <Edit2 size={14} />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Monthly Budget</DialogTitle>
              <DialogDescription>
                Enter your target monthly spending limit for subscriptions.
              </DialogDescription>
            </DialogHeader>
            <div className={styles.inputContainer}>
              <label htmlFor="budget-amount" className={styles.label}>
                Monthly Limit ($)
              </label>
              <Input
                id="budget-amount"
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                placeholder="e.g. 100"
                autoFocus
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Cancel</Button>
              </DialogClose>
              <Button onClick={handleSaveBudget} disabled={isUpdating}>
                {isUpdating ? "Saving..." : "Save Budget"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Gauge Section */}
      <div className={styles.gaugeSection}>
        <CircularBudgetGauge percentage={percentage} />
        <div className={styles.statsDetails}>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Spent</span>
            <span className={styles.statAmount}>
              ${totalMonthlySpend.toFixed(2)}
            </span>
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Budget</span>
            <span className={styles.statAmount}>
              ${monthlyBudget.toFixed(0)}
            </span>
          </div>
          <div className={styles.statInfo}>
            <span className={styles.statLabel}>Days Left</span>
            <span className={styles.statAmount}>{daysRemaining}</span>
          </div>
        </div>
      </div>

      {/* Breakdown Section */}
      <div className={styles.breakdownSection}>
        <button
          className={styles.breakdownToggle}
          onClick={() => setIsBreakdownExpanded(!isBreakdownExpanded)}
        >
          <span className={styles.breakdownToggleText}>Budget Breakdown</span>
          {isBreakdownExpanded ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </button>

        {isBreakdownExpanded && (
          <div className={styles.breakdownContent}>
            <BudgetBreakdownBar
              label="Budget Usage"
              current={totalMonthlySpend}
              total={monthlyBudget}
              description={`$${totalMonthlySpend.toFixed(
                0
              )} spent of $${monthlyBudget.toFixed(0)} budget (${Math.round(
                percentage
              )}%)`}
            />
            <BudgetBreakdownBar
              label="Spending Pace"
              current={averageDailySpend}
              total={targetDailySpend}
              description={`Daily average: $${averageDailySpend.toFixed(
                2
              )} vs target $${targetDailySpend.toFixed(2)} ${
                isOnTrack ? "(on track)" : "(over pace)"
              }`}
            />
            <BudgetBreakdownBar
              label="Days Progress"
              current={currentDay}
              total={daysInMonth}
              description={`Day ${currentDay} of ${daysInMonth} (${daysRemaining} days remaining)`}
            />
          </div>
        )}
      </div>

      {/* Budget Insight Section */}
      <div className={styles.insightSection}>
        <div className={styles.insightHeader}>
          <div className={styles.insightIcon}>
            <Lightbulb size={16} />
          </div>
          <span className={styles.insightLabel}>Budget Tip</span>
        </div>
        <h4 className={styles.insightTitle}>{insightTitle}</h4>
        <p className={styles.insightDescription}>{insightDescription}</p>
        {showActionItems && topCategories.length > 0 && (
          <div className={styles.actionItems}>
            {topCategories.slice(0, 2).map((cat) => (
              <div key={cat.category} className={styles.actionItem}>
                <span className={styles.actionItemName}>
                  {formatCategory(cat.category)}
                </span>
                <span className={styles.actionItemAmount}>
                  ${cat.amount.toFixed(2)}/mo
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Top Spending Section */}
      {topCategories.length > 0 && (
        <div className={styles.topSpending}>
          <h5 className={styles.topSpendingTitle}>
            Top Categories ({topCategories.length})
          </h5>
          <div className={styles.categoryList}>
            {topCategories.map((cat) => {
              const catPercentage = (cat.amount / totalMonthlySpend) * 100;
              return (
                <div key={cat.category} className={styles.categoryItem}>
                  <div className={styles.categoryItemHeader}>
                    <span className={styles.categoryItemName}>
                      {formatCategory(cat.category)}
                    </span>
                    <div className={styles.categoryItemAmounts}>
                      <span className={styles.categoryItemAmount}>
                        ${cat.amount.toFixed(2)}
                      </span>
                      <span className={styles.categoryItemPercentage}>
                        {catPercentage.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};