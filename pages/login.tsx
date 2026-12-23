import React from "react";
import { Link, Navigate } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/Tabs";
import { PasswordLoginForm } from "../components/PasswordLoginForm";
import { PasswordRegisterForm } from "../components/PasswordRegisterForm";
import { useAuth } from "../helpers/useAuth";
import styles from "./login.module.css";

export default function LoginPage() {
  const { authState } = useAuth();

  // Redirect if already logged in
  if (authState.type === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <Link to="/" className={styles.logo}>
            MoneyTrackrr
          </Link>
          <p className={styles.subtitle}>
            Your privacy-first subscription tracker
          </p>
        </div>

        <Tabs defaultValue="login" className={styles.tabs}>
          <TabsList className={styles.tabsList}>
            <TabsTrigger value="login" className={styles.tabTrigger}>
              Log In
            </TabsTrigger>
            <TabsTrigger value="register" className={styles.tabTrigger}>
              Register
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className={styles.tabContent}>
            <PasswordLoginForm />
          </TabsContent>

          <TabsContent value="register" className={styles.tabContent}>
            <PasswordRegisterForm />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}