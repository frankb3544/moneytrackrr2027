import React, { useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import styles from "./DuplicateWarning.module.css";

interface DuplicateWarningProps {
  name: string;
  existingNames: string[];
}

export const DuplicateWarning: React.FC<DuplicateWarningProps> = ({ name, existingNames }) => {
  const duplicateMatch = useMemo(() => {
    const trimmed = name.trim().toLowerCase();
    if (trimmed.length < 2) return null;

    return existingNames.find((existing) => {
      const existingLower = existing.toLowerCase();
      return existingLower.includes(trimmed) || trimmed.includes(existingLower);
    });
  }, [name, existingNames]);

  if (!duplicateMatch) return null;

  return (
    <div className={styles.warningContainer} role="alert">
      <AlertTriangle className={styles.icon} />
      <div className={styles.textContainer}>
        <span className={styles.title}>Possible Duplicate Detected</span>
        <p className={styles.description}>
          A subscription with a similar name (<strong>{duplicateMatch}</strong>) already exists in your records.
        </p>
      </div>
    </div>
  );
};