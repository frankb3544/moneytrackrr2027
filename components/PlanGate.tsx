import React from "react";
import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import { FeatureId, planAccess } from "../helpers/planAccess";
import { usePlanAccess } from "../helpers/usePlanAccess";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { Skeleton } from "./Skeleton";
import styles from "./PlanGate.module.css";

export interface PlanGateProps {
  feature: FeatureId;
  children: React.ReactNode;
  title?: string;
  description?: string;
  variant?: "card" | "overlay";
  className?: string;
}

export const PlanGate: React.FC<PlanGateProps> = ({
  feature,
  children,
  title,
  description,
  variant = "card",
  className = "",
}) => {
  const { isLoading, hasFeature } = usePlanAccess();

  if (isLoading) {
    return (
      <div className={`${styles.loadingContainer} ${className}`}>
        <Skeleton className={styles.loadingSkeleton} />
      </div>
    );
  }

  if (hasFeature(feature)) {
    return <>{children}</>;
  }

  const requiredPlan = planAccess.requiredPlanFor(feature);
  const planLabel = planAccess.getPlanLabel(requiredPlan);
  const featureLabel = planAccess.getFeatureLabel(feature);
  const upgradeMessage = planAccess.planUpgradeMessage(feature);

  const displayTitle = title || "Feature Locked";
  const displayDesc = description || upgradeMessage;

  const upsellContent = (
    <div className={styles.upsellCard}>
      <div className={styles.iconContainer}>
        <Lock className={styles.lockIcon} size={24} />
      </div>
      <h3 className={styles.upsellTitle}>{displayTitle}</h3>
      <p className={styles.upsellDesc}>{displayDesc}</p>
      
      <div className={styles.badgeContainer}>
        <Badge variant="secondary">Requires {planLabel}</Badge>
      </div>

      <Button variant="primary" asChild className={styles.upgradeBtn}>
        <Link to="/pricing">Upgrade to {planLabel}</Link>
      </Button>
    </div>
  );

  if (variant === "overlay") {
    return (
      <div className={`${styles.overlayContainer} ${className}`}>
        <div className={styles.overlayContentBlurred} aria-hidden="true">
          {children}
        </div>
        <div className={styles.overlayWrapper}>
          {upsellContent}
        </div>
      </div>
    );
  }

  // default to card
  return <div className={`${styles.cardContainer} ${className}`}>{upsellContent}</div>;
};