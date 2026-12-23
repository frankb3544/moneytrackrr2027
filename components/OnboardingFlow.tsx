import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Circle, CreditCard, Bell, PieChart, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth, AUTH_QUERY_KEY } from "../helpers/useAuth";
import { useSubscriptions } from "../helpers/subscriptionHooks";
import { useBudget } from "../helpers/budgetHooks";
import { postProfile } from "../endpoints/user/profile_POST.schema";
import { Progress } from "./Progress";
import { Button } from "./Button";
import { User } from "../helpers/User";
import styles from "./OnboardingFlow.module.css";

export const OnboardingFlow: React.FC = () => {
  const { authState } = useAuth();
  const queryClient = useQueryClient();

  const { data: subsData, isLoading: isLoadingSubs } = useSubscriptions();
  const { data: budgetData, isLoading: isLoadingBudget } = useBudget();

  const user = authState.type === "authenticated" ? authState.user : null;

  const hasFirstSub = (subsData?.subscriptions?.length ?? 0) > 0;
  const hasBudget = budgetData?.monthlyBudget != null;
  const hasNotifications = !!user?.emailNotificationsEnabled;

  const steps = useMemo(() => [
    {
      id: "subs",
      title: "Add your first subscription",
      description: "Start tracking by adding a manual subscription or importing.",
      isComplete: hasFirstSub,
      icon: <CreditCard className={styles.stepIcon} />,
      link: "/subscriptions",
      actionText: "Go to Subscriptions",
    },
    {
      id: "budget",
      title: "Set a monthly budget",
      description: "Define a threshold to get alerts when you approach your limit.",
      isComplete: hasBudget,
      icon: <PieChart className={styles.stepIcon} />,
      link: "/settings",
      actionText: "Set Budget",
    },
    {
      id: "notifications",
      title: "Enable notifications",
      description: "Enable email reminders before your subscriptions renew.",
      isComplete: hasNotifications,
      icon: <Bell className={styles.stepIcon} />,
      link: "/settings",
      actionText: "Update Preferences",
    },
  ], [hasFirstSub, hasBudget, hasNotifications]);

  const completedCount = steps.filter(s => s.isComplete).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  const handleDismiss = async () => {
    if (!user) return;
    try {
      // Optimistic update
      queryClient.setQueryData(AUTH_QUERY_KEY, (old: User | undefined) => {
        if (!old) return old;
        return { ...old, hasCompletedOnboarding: true };
      });
      
      // Background mutation
      await postProfile({ displayName: user.displayName, hasCompletedOnboarding: true });
      toast.success("Onboarding dismissed.");
    } catch (error) {
      // Revert if needed (simplified here by invalidating)
      queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEY });
      toast.error("Failed to dismiss onboarding.");
    }
  };

  if (!user || (user as any).hasCompletedOnboarding) {
    return null;
  }

  // Prevent flash of empty states while loading
  if (isLoadingSubs || isLoadingBudget) {
    return null; 
  }

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <h2 className={styles.title}>Welcome to Vibe Subscriptions</h2>
            <p className={styles.subtitle}>Complete these quick steps to get the most out of your tracker.</p>
          </div>
          <Button variant="ghost" size="icon" onClick={handleDismiss} className={styles.dismissBtn} title="Dismiss onboarding">
            <X className={styles.closeIcon} />
          </Button>
        </div>
        <div className={styles.progressSection}>
          <div className={styles.progressLabels}>
            <span>{progressPercent}% Completed</span>
            <span>{completedCount} of {steps.length} steps</span>
          </div>
          <Progress value={progressPercent} className={styles.progressBar} />
        </div>
      </div>

      <div className={styles.stepsList}>
        {steps.map((step) => (
          <div key={step.id} className={`${styles.stepRow} ${step.isComplete ? styles.stepCompleted : ""}`}>
            <div className={styles.stepStatus}>
              {step.isComplete ? (
                <CheckCircle2 className={styles.checkIcon} />
              ) : (
                <Circle className={styles.circleIcon} />
              )}
            </div>
            
            <div className={styles.stepContent}>
              <div className={styles.stepIconWrapper}>
                {step.icon}
              </div>
              <div className={styles.stepText}>
                <h4 className={styles.stepTitle}>{step.title}</h4>
                <p className={styles.stepDesc}>{step.description}</p>
              </div>
            </div>

            <div className={styles.stepAction}>
              {!step.isComplete && (
                <Button variant="outline" size="sm" asChild>
                  <Link to={step.link}>{step.actionText}</Link>
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};