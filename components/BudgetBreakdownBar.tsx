import React from "react";
import { Progress } from "./Progress";
import styles from "./BudgetBreakdownBar.module.css";

interface BudgetBreakdownBarProps {
  label: string;
  current: number;
  total: number;
  description: string;
  className?: string;
}

export const BudgetBreakdownBar: React.FC<BudgetBreakdownBarProps> = ({
  label,
  current,
  total,
  description,
  className,
}) => {
  const percentage = Math.min((current / total) * 100, 100);

  // Color based on percentage
  let color = "var(--success)";
  if (percentage >= 100) {
    color = "var(--error)";
  } else if (percentage >= 80) {
    color = "color-mix(in srgb, var(--warning) 60%, var(--error))";
  } else if (percentage >= 60) {
    color = "var(--warning)";
  }

  return (
    <div className={`${styles.container} ${className || ""}`}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.score} style={{ color }}>
          {current.toFixed(0)}/{total.toFixed(0)}
        </span>
      </div>
      <div className={styles.progressWrapper}>
        <Progress value={percentage} />
      </div>
      <p className={styles.description}>{description}</p>
    </div>
  );
};