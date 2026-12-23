import React from "react";
import { Link } from "react-router-dom";
import { Button } from "./Button";
import styles from "./DemoBanner.module.css";

export const DemoBanner = () => {
  return (
    <div className={styles.banner}>
      <div className={styles.content}>
        <span className={styles.icon} role="img" aria-label="demo">
          🎭
        </span>
        <span className={styles.text}>
          Demo Mode - Explore with sample data
        </span>
      </div>
      <Button
        asChild
        size="sm"
        variant="secondary"
        className={styles.ctaButton}
      >
        <Link to="/login">Sign Up Free</Link>
      </Button>
    </div>
  );
};