import React from "react";
import styles from "./CircularBudgetGauge.module.css";

interface CircularBudgetGaugeProps {
  percentage: number;
  className?: string;
}

export const CircularBudgetGauge: React.FC<CircularBudgetGaugeProps> = ({
  percentage,
  className,
}) => {
  const radius = 70;
  const strokeWidth = 12;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (Math.min(percentage, 100) / 100) * circumference;

  // Color coding and label
  let gaugeColor = "var(--success)";
  let label = "On Track";
  if (percentage > 100) {
    gaugeColor = "var(--error)";
    label = "Over Budget";
  } else if (percentage >= 80) {
    gaugeColor = "color-mix(in srgb, var(--warning) 60%, var(--error))";
    label = "At Limit";
  } else if (percentage >= 60) {
    gaugeColor = "var(--warning)";
    label = "Caution";
  }

  return (
    <div className={`${styles.container} ${className || ""}`}>
      <svg height={radius * 2} width={radius * 2} className={styles.svg}>
        {/* Background circle */}
        <circle
          stroke="var(--muted)"
          fill="transparent"
          strokeWidth={strokeWidth}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
        {/* Progress circle */}
        <circle
          stroke={gaugeColor}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference + " " + circumference}
          style={{ strokeDashoffset }}
          strokeLinecap="round"
          r={normalizedRadius}
          cx={radius}
          cy={radius}
          className={styles.progressCircle}
        />
      </svg>
      <div className={styles.content}>
        <div className={styles.percentage} style={{ color: gaugeColor }}>
          {Math.round(percentage)}%
        </div>
        <div className={styles.label}>{label}</div>
      </div>
    </div>
  );
};