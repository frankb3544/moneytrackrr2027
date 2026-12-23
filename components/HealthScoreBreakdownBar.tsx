import React from "react";
import { Progress } from "./Progress";
import styles from "./HealthScoreBreakdownBar.module.css";

interface HealthScoreBreakdownBarProps {
  label: string;
  score: number;
  maxScore: number;
  description: string;
  className?: string;
}

export const HealthScoreBreakdownBar: React.FC<HealthScoreBreakdownBarProps> = ({
  label,
  score,
  maxScore,
  description,
  className,
}) => {
  const percentage = (score / maxScore) * 100;

  // Color based on percentage
  let color = "var(--error)";
  if (percentage >= 80) {
    color = "var(--success)";
  } else if (percentage >= 50) {
    color = "var(--warning)";
  }

  return (
    <div className={`${styles.container} ${className || ""}`}>
      <div className={styles.header}>
        <span className={styles.label}>{label}</span>
        <span className={styles.score} style={{ color }}>
          {score}/{maxScore}
        </span>
      </div>
      <div className={styles.progressWrapper}>
        <Progress value={percentage} />
      </div>
      <p className={styles.description}>{description}</p>
    </div>
  );
};