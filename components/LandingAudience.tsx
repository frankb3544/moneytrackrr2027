import React from "react";
import { Layers, Wallet, Lock, Briefcase } from "lucide-react";
import styles from "./LandingAudience.module.css";

export const LandingAudience = () => {
  return (
    <section className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Perfect For</h2>
        <div className={styles.grid}>
          <div className={styles.item}>
            <div className={styles.iconCircle}>
              <Layers size={24} />
            </div>
            <div className={styles.content}>
              <h3 className={styles.itemTitle}>Subscription Collectors</h3>
              <p className={styles.itemText}>
                Streaming services, gym memberships, software tools—keep them all organized in one dashboard.
              </p>
            </div>
          </div>

          <div className={styles.item}>
            <div className={styles.iconCircle}>
              <Wallet size={24} />
            </div>
            <div className={styles.content}>
              <h3 className={styles.itemTitle}>Budget-Conscious Individuals</h3>
              <p className={styles.itemText}>
                Track every dollar. Set strict budgets and get alerted when you're about to overspend.
              </p>
            </div>
          </div>

          <div className={styles.item}>
            <div className={styles.iconCircle}>
              <Lock size={24} />
            </div>
            <div className={styles.content}>
              <h3 className={styles.itemTitle}>Privacy-Focused Users</h3>
              <p className={styles.itemText}>
                No need to share bank logins or credit card details. Total control with manual entry security.
              </p>
            </div>
          </div>

          <div className={styles.item}>
            <div className={styles.iconCircle}>
              <Briefcase size={24} />
            </div>
            <div className={styles.content}>
              <h3 className={styles.itemTitle}>Busy Professionals</h3>
              <p className={styles.itemText}>
                Focus on your work, not your bills. We handle the reminders so you never forget a due date.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};