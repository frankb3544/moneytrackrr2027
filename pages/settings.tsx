import React from "react";
import { useAuth } from "../helpers/useAuth";
import { useSettings } from "../helpers/useSettings";
import { Separator } from "../components/Separator";
import { Skeleton } from "../components/Skeleton";
import { format } from "date-fns";
import { SettingsProfileForm } from "../components/SettingsProfileForm";
import { SettingsDeleteAccount } from "../components/SettingsDeleteAccount";
import { ThemeModeSwitch } from "../components/ThemeModeSwitch";
import { SettingsBudgetForm } from "../components/SettingsBudgetForm";
import { SettingsSMSForm } from "../components/SettingsSMSForm";
import { SettingsPushForm } from "../components/SettingsPushForm";
import styles from "./settings.module.css";

export default function SettingsPage() {
  const { authState } = useAuth();
  const { userStats } = useSettings();

  if (authState.type !== "authenticated") {
    return null; // AppLayout handles redirect/loading usually
  }

  const user = authState.user;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your profile and account preferences</p>
      </header>

      <Separator />

      {/* Profile Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Profile</h2>
        <div className={styles.card}>
          <SettingsProfileForm user={user} />
        </div>
      </section>

      {/* Appearance Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Appearance</h2>
        <div className={styles.card}>
          <div className={styles.settingRow}>
            <div className={styles.settingInfo}>
              <div className={styles.settingLabel}>Theme Mode</div>
              <div className={styles.settingDescription}>
                Choose your preferred color theme
              </div>
            </div>
            <ThemeModeSwitch />
          </div>
        </div>
      </section>

      {/* Notifications Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Notifications</h2>
        <div className={styles.card}>
          <SettingsPushForm />
          <Separator />
          <SettingsSMSForm user={user} />
        </div>
      </section>

      {/* Budget Settings Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Budget Settings</h2>
        <div className={styles.card}>
          <SettingsBudgetForm />
        </div>
      </section>

      {/* Account Section */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Account</h2>
        <div className={styles.card}>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Email Address</span>
              <span className={styles.infoValue}>{user.email}</span>
            </div>
            
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Member Since</span>
              <span className={styles.infoValue}>
                {user.createdAt ? format(new Date(user.createdAt), "MMMM d, yyyy") : "Unknown"}
              </span>
            </div>

            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Total Subscriptions</span>
              <span className={styles.infoValue}>
                {userStats.isLoading ? (
                  <Skeleton style={{ width: "2rem", height: "1.5rem", display: "inline-block" }} />
                ) : (
                  userStats.data?.subscriptionCount ?? 0
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Danger Zone */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle} style={{ color: "var(--error)" }}>Danger Zone</h2>
        <div className={styles.dangerCard}>
          <div className={styles.dangerHeader}>
            <div className={styles.dangerTitle}>Delete Account</div>
            <div className={styles.dangerDescription}>
              Permanently delete your account and all associated data. This action cannot be undone.
            </div>
          </div>
          
          <SettingsDeleteAccount />
        </div>
      </section>
    </div>
  );
}