import React, { useEffect, useState } from "react";
import { useBudget, useUpdateBudget } from "../helpers/budgetHooks";
import { Button } from "./Button";
import { Input } from "./Input";
import { Skeleton } from "./Skeleton";
import { toast } from "sonner";
import styles from "./SettingsBudgetForm.module.css";

export const SettingsBudgetForm = () => {
  const { data: budgetData, isLoading: isBudgetLoading } = useBudget();
  const { mutate: updateBudget, isPending: isSaving } = useUpdateBudget();

  const [monthlyBudget, setMonthlyBudget] = useState<string>("");
  const [alertThreshold, setAlertThreshold] = useState<string>("80");

  useEffect(() => {
    if (budgetData) {
      setMonthlyBudget(budgetData.monthlyBudget?.toString() ?? "");
      setAlertThreshold(budgetData.budgetAlertThreshold?.toString() ?? "80");
    }
  }, [budgetData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const budgetValue = monthlyBudget === "" ? null : parseFloat(monthlyBudget);
    const thresholdValue =
      alertThreshold === "" ? null : parseFloat(alertThreshold);

    // Basic validation
    if (thresholdValue !== null && (thresholdValue < 1 || thresholdValue > 100)) {
      toast.error("Alert threshold must be between 1 and 100");
      return;
    }

    updateBudget(
      {
        monthlyBudget: budgetValue,
        budgetAlertThreshold: thresholdValue,
      },
      {
        onSuccess: () => {
          toast.success("Budget settings updated successfully");
        },
        onError: (error) => {
          toast.error(
            error instanceof Error ? error.message : "Failed to update budget"
          );
        },
      }
    );
  };

  if (isBudgetLoading) {
    return (
      <div className={styles.form}>
        <div className={styles.fieldGroup}>
          <Skeleton style={{ height: "1.5rem", width: "150px" }} />
          <Skeleton style={{ height: "2.5rem", width: "100%" }} />
        </div>
        <div className={styles.fieldGroup}>
          <Skeleton style={{ height: "1.5rem", width: "150px" }} />
          <Skeleton style={{ height: "2.5rem", width: "100%" }} />
        </div>
        <Skeleton style={{ height: "2.5rem", width: "100px", alignSelf: "flex-end" }} />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <div className={styles.fieldGroup}>
        <label htmlFor="monthlyBudget" className={styles.label}>
          Monthly Budget Target
        </label>
        <Input
          id="monthlyBudget"
          type="number"
          step="0.01"
          min="0"
          placeholder="e.g. 1000"
          value={monthlyBudget}
          onChange={(e) => setMonthlyBudget(e.target.value)}
        />
        <p className={styles.description}>
          Set a target amount for your monthly spending. Leave empty to disable
          budget tracking.
        </p>
      </div>

      <div className={styles.fieldGroup}>
        <label htmlFor="alertThreshold" className={styles.label}>
          Alert Threshold (%)
        </label>
        <Input
          id="alertThreshold"
          type="number"
          min="1"
          max="100"
          placeholder="80"
          value={alertThreshold}
          onChange={(e) => setAlertThreshold(e.target.value)}
        />
        <p className={styles.description}>
          Get notified when your spending reaches this percentage of your monthly
          budget (1-100).
        </p>
      </div>

      <div className={styles.actions}>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
};