import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./Dialog";
import { Button } from "./Button";
import { Switch } from "./Switch";
import { Badge } from "./Badge";
import { usePlanAccess } from "../helpers/usePlanAccess";
import { planAccess, FeatureId } from "../helpers/planAccess";
import styles from "./UpgradeModal.module.css";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature?: FeatureId;
  reason?: string;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  open,
  onOpenChange,
  feature,
  reason,
}) => {
  const [isYearly, setIsYearly] = useState(false);
  const { plan } = usePlanAccess();
  
  const currentPlanRank = planAccess.PLAN_RANKS[plan];
  
  // Do not show cards the user has already met or exceeded
  const showPro = currentPlanRank < planAccess.PLAN_RANKS["pro"];
  const showBusiness = currentPlanRank < planAccess.PLAN_RANKS["business"];
  const showLifetime = currentPlanRank < planAccess.PLAN_RANKS["lifetime"];

  const hasUpgrades = showPro || showBusiness || showLifetime;

  const planLabel = planAccess.getPlanLabel(plan);
  
  const titleText = "Upgrade Your Plan";
  let descriptionText = "Upgrade to unlock unlimited tracking and advanced features.";
  
  if (feature) {
    descriptionText = planAccess.planUpgradeMessage(feature);
  } else if (reason) {
    descriptionText = reason;
  } else if (plan === "starter") {
    descriptionText = `You've reached the ${planAccess.STARTER_SUBSCRIPTION_LIMIT}-subscription limit of the Starter plan. Upgrade to unlock unlimited tracking.`;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={styles.modalContent}>
        <DialogHeader className={styles.header}>
          <div className={styles.currentPlan}>
            <Badge variant="outline">Current Plan: {planLabel}</Badge>
          </div>
          <DialogTitle className={styles.title}>{hasUpgrades ? titleText : "You're All Set!"}</DialogTitle>
          <DialogDescription className={styles.subtitle}>
            {hasUpgrades ? descriptionText : "You already have full access to all features."}
          </DialogDescription>
        </DialogHeader>

        {hasUpgrades ? (
          <>
            <div className={styles.toggleWrapper}>
              <div className={styles.toggleContainer}>
                <button
                  type="button"
                  className={`${styles.toggleLabel} ${!isYearly ? styles.activeLabel : ""}`}
                  onClick={() => setIsYearly(false)}
                >
                  Monthly
                </button>
                <Switch
                  id="modal-billing-toggle"
                  checked={isYearly}
                  onCheckedChange={setIsYearly}
                />
                <button
                  type="button"
                  className={`${styles.toggleLabel} ${isYearly ? styles.activeLabel : ""}`}
                  onClick={() => setIsYearly(true)}
                >
                  Yearly{" "}
                  <Badge variant="success" className={styles.saveBadge}>
                    Save up to 38%
                  </Badge>
                </button>
              </div>
            </div>

            <div className={styles.grid}>
              {/* Pro */}
              {showPro && (
                <div className={`${styles.card} ${styles.cardPro}`}>
                  <div className={styles.popularBadge}>Most Popular</div>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.planName}>Pro</h3>
                    <div className={styles.priceContainer}>
                      <span className={styles.price}>
                        ${isYearly ? "59" : "7.99"}
                      </span>
                      <span className={styles.period}>
                        / {isYearly ? "yr" : "mo"}
                      </span>
                    </div>
                  </div>
                  <div className={styles.cardFeatures}>
                    <ul className={styles.featureList}>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Unlimited
                        subscriptions & categories
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Subscription
                        Health Score & insights
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Smart
                        consolidation recommendations
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Email
                        renewal reminders
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> CSV & bank
                        statement importer
                      </li>
                    </ul>
                  </div>
                  <div className={styles.cardFooter}>
                    <Button
                      variant="primary"
                      className={styles.fullWidth}
                      asChild
                      onClick={() => onOpenChange(false)}
                    >
                      <Link to="/pricing">Upgrade to Pro</Link>
                    </Button>
                  </div>
                </div>
              )}

              {/* Business */}
              {showBusiness && (
                <div className={styles.card}>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.planName}>Business</h3>
                    <div className={styles.priceContainer}>
                      <span className={styles.price}>
                        ${isYearly ? "119" : "14.99"}
                      </span>
                      <span className={styles.period}>
                        / {isYearly ? "yr" : "mo"}
                      </span>
                    </div>
                  </div>
                  <div className={styles.cardFeatures}>
                    <ul className={styles.featureList}>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Everything in
                        Pro
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Polished PDF
                        export for tax write-offs
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> PDF reports for
                        budget & insights
                      </li>
                    </ul>
                  </div>
                  <div className={styles.cardFooter}>
                    <Button
                      variant="primary"
                      className={styles.fullWidth}
                      asChild
                      onClick={() => onOpenChange(false)}
                    >
                      <Link to="/pricing">Upgrade to Business</Link>
                    </Button>
                  </div>
                </div>
              )}

              {/* Lifetime */}
              {showLifetime && (
                <div className={`${styles.card} ${styles.cardLifetime}`}>
                  <div className={styles.limitedBadge}>
                    <Badge variant="warning">Limited Offer</Badge>
                  </div>
                  <div className={styles.cardHeader}>
                    <h3 className={styles.planName}>Lifetime</h3>
                    <div className={styles.priceContainer}>
                      <span className={styles.price}>$99</span>
                      <span className={styles.originalPrice}><s>$149</s></span>
                      <span className={styles.period}>/ one-time</span>
                    </div>
                  </div>
                  <div className={styles.cardFeatures}>
                    <ul className={styles.featureList}>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Lifetime
                        access to all Pro features
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> All future
                        updates included
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Priority
                        customer support
                      </li>
                      <li>
                        <Check size={16} className={styles.checkIcon} /> Zero
                        recurring fees
                      </li>
                    </ul>
                  </div>
                  <div className={styles.cardFooter}>
                    <Button
                      variant="primary"
                      className={styles.fullWidth}
                      asChild
                      onClick={() => onOpenChange(false)}
                    >
                      <Link to="/pricing">Get Lifetime Access</Link>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className={styles.cardFooter}>
            <Button
              variant="outline"
              className={styles.fullWidth}
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};