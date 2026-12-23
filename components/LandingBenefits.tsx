import React from "react";
import { Clock, PieChart, XCircle, ShieldCheck } from "lucide-react";
import styles from "./LandingBenefits.module.css";

export const LandingBenefits = () => {
  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Why MoneyTrackrr?</h2>
      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.iconWrapper}>
            <Clock size={28} />
          </div>
          <h3 className={styles.cardTitle}>Never Miss a Renewal</h3>
          <p className={styles.cardText}>
            Get reminded before every charge hits your account. No more accidental auto-renewals for services you stopped using months ago.
          </p>
        </div>
        <div className={styles.card}>
          <div className={styles.iconWrapper}>
            <PieChart size={28} />
          </div>
          <h3 className={styles.cardTitle}>See the Full Picture</h3>
          <p className={styles.cardText}>
            Know exactly where your money goes each month. Visualize your spending patterns and identify where you can save.
          </p>
        </div>
        <div className={styles.card}>
          <div className={styles.iconWrapper}>
            <XCircle size={28} />
          </div>
          <h3 className={styles.cardTitle}>Cancel with Confidence</h3>
          <p className={styles.cardText}>
            Identify unused subscriptions easily. We help you spot the leaks in your budget so you can plug them instantly.
          </p>
        </div>
        <div className={styles.card}>
          <div className={styles.iconWrapper}>
            <ShieldCheck size={28} />
          </div>
          <h3 className={styles.cardTitle}>Privacy by Design</h3>
          <p className={styles.cardText}>
            We don't need your bank credentials. Your data is yours. Manually track what matters without sharing sensitive financial access.
          </p>
        </div>
      </div>
    </section>
  );
};