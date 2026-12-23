import React from "react";
import styles from "./CircularHealthScore.module.css";

interface CircularHealthScoreProps {
  score: number;
  className?: string;
}

export const CircularHealthScore: React.FC<CircularHealthScoreProps> = ({
  score,
  className,
}) => {
  const radius = 70;
  const strokeWidth = 12;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Color coding
  let scoreColor = "var(--error)";
  let label = "Needs Work";
  if (score >= 80) {
    scoreColor = "var(--success)";
    label = "Excellent";
  } else if (score > 50) {
    scoreColor = "var(--warning)";
    label = "Good";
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
          stroke={scoreColor}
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
        <div className={styles.score} style={{ color: scoreColor }}>
          {score}
        </div>
        <div className={styles.label}>{label}</div>
      </div>
    </div>
  );
};