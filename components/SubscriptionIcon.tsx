import React, { useState } from "react";
import styles from "./SubscriptionIcon.module.css";

export interface SubscriptionIconProps {
  name: string;
  iconUrl?: string | null;
  category?: string | null;
  domain?: string | null;
  size?: number;
  className?: string;
}

export const SubscriptionIcon: React.FC<SubscriptionIconProps> = ({
  name,
  iconUrl,
  domain,
  size = 40,
  className,
}) => {
  const [iconError, setIconError] = useState(false);
  const [faviconError, setFaviconError] = useState(false);

  if (iconUrl && !iconError) {
    return (
      <div
        className={`${styles.container} ${className || ""}`}
        style={{ width: size, height: size }}
      >
        <img
          src={iconUrl}
          alt={name}
          className={styles.image}
          onError={() => setIconError(true)}
        />
      </div>
    );
  }

  if (domain && !faviconError) {
    return (
      <div
        className={`${styles.container} ${className || ""}`}
        style={{ width: size, height: size }}
      >
        <img
          src={`https://www.google.com/s2/favicons?domain=${domain}&sz=128`}
          alt={name}
          className={styles.image}
          onError={() => setFaviconError(true)}
        />
      </div>
    );
  }

  const initial = name ? name.charAt(0).toUpperCase() : "?";

  return (
    <div
      className={`${styles.container} ${styles.monogram} ${className || ""}`}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      title={name}
    >
      {initial}
    </div>
  );
};