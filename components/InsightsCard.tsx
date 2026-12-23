import React, { useState } from "react";
import { ChevronDown, ChevronUp, TrendingUp, Settings } from "lucide-react";
import { useInsights } from "../helpers/insightsHooks";
import { useBudget } from "../helpers/budgetHooks";
import { Skeleton } from "./Skeleton";
import { Button } from "./Button";
import { CircularHealthScore } from "./CircularHealthScore";
import { HealthScoreBreakdownBar } from "./HealthScoreBreakdownBar";
import { Link } from "react-router-dom";
import styles from "./InsightsCard.module.css";

interface InsightsCardProps {
  className?: string;
}

export const InsightsCard: React.FC<InsightsCardProps> = ({ className }) => {
  const { data, isFetching } = useInsights();
  const { data: budgetData } = useBudget();
  const [isBreakdownExpanded, setIsBreakdownExpanded] = useState(false);

  if (isFetching) {
    return (
      <div className={`${styles.card} ${className || ""}`}>
        <div className={styles.header}>
          <Skeleton style={{ width: "200px", height: "1.5rem" }} />
        </div>
        <div className={styles.scoreSection}>
          <Skeleton
            style={{
              width: "140px",
              height: "140px",
              borderRadius: "50%",
            }}
          />
        </div>
        <div className={styles.content}>
          <Skeleton style={{ width: "100%", height: "4rem" }} />
          <Skeleton style={{ width: "100%", height: "4rem" }} />
        </div>
      </div>
    );
  }

  // Empty state: no budget set
  if (!data?.hasBudgetSet) {
    return (
      <div className={`${styles.card} ${className || ""}`}>
        <div className={styles.header}>
          <h3 className={styles.title}>Subscription Health Score</h3>
        </div>
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>
            <Settings size={24} />
          </div>
          <p className={styles.emptyTitle}>Set Your Budget to Get Started</p>
          <p className={styles.emptyText}>
            Track your subscription health by setting a monthly budget. We'll
            help you optimize your spending and find savings opportunities.
          </p>
          <Button asChild>
            <Link to="/settings">Set Budget</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.card} ${className || ""}`}>
      <div className={styles.header}>
        <h3 className={styles.title}>Subscription Health Score</h3>
      </div>

      {/* Score Circle */}
      <div className={styles.scoreSection}>
        <CircularHealthScore score={data.overallScore} />
        <div className={styles.scoreDetails}>
          <div className={styles.spendingInfo}>
            <span className={styles.spendingLabel}>Current Spending</span>
            <span className={styles.spendingAmount}>
              ${data.currentSpending.toFixed(2)}/mo
            </span>
          </div>
          {data.budgetLimit && (
            <div className={styles.budgetInfo}>
              <span className={styles.budgetLabel}>Budget</span>
              <span className={styles.budgetAmount}>
                ${data.budgetLimit.toFixed(0)}/mo
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Breakdown */}
      <div className={styles.breakdownSection}>
        <button
          className={styles.breakdownToggle}
          onClick={() => setIsBreakdownExpanded(!isBreakdownExpanded)}
        >
          <span className={styles.breakdownToggleText}>Score Breakdown</span>
          {isBreakdownExpanded ? (
            <ChevronUp size={16} />
          ) : (
            <ChevronDown size={16} />
          )}
        </button>

        {isBreakdownExpanded && (
          <div className={styles.breakdownContent}>
            <HealthScoreBreakdownBar
              label="Budget Adherence"
              score={data.breakdown.budgetAdherence.score}
              maxScore={data.breakdown.budgetAdherence.maxScore}
              description={data.breakdown.budgetAdherence.description}
            />
            <HealthScoreBreakdownBar
              label="Category Organization"
              score={data.breakdown.categoryOrganization.score}
              maxScore={data.breakdown.categoryOrganization.maxScore}
              description={data.breakdown.categoryOrganization.description}
            />
            <HealthScoreBreakdownBar
              label="Service Overlap"
              score={data.breakdown.serviceOverlap.score}
              maxScore={data.breakdown.serviceOverlap.maxScore}
              description={data.breakdown.serviceOverlap.description}
            />
          </div>
        )}
      </div>

      {/* Top Recommendation */}
      {data.topRecommendation && (
        <div className={styles.recommendationSection}>
          <div className={styles.recommendationHeader}>
            <div className={styles.recommendationIcon}>
              <TrendingUp size={16} />
            </div>
            <span className={styles.recommendationLabel}>Top Action</span>
          </div>
          <h4 className={styles.recommendationTitle}>
            {data.topRecommendation.title}
          </h4>
          <p className={styles.recommendationDescription}>
            {data.topRecommendation.description}
          </p>
          <div className={styles.actionItems}>
            {data.topRecommendation.actionItems.map((item) => (
              <div key={item.subscriptionId} className={styles.actionItem}>
                <span className={styles.actionItemName}>{item.name}</span>
                <span className={styles.actionItemAmount}>
                  ${item.amount.toFixed(2)}/mo
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Recommendations (if more than 1) */}
      {data.recommendations.length > 1 && (
        <div className={styles.allRecommendations}>
          <h5 className={styles.allRecommendationsTitle}>
            More Opportunities ({data.recommendations.length - 1})
          </h5>
          <div className={styles.recommendationsList}>
            {data.recommendations.slice(1).map((rec, idx) => (
              <div key={idx} className={styles.recommendationItem}>
                <div className={styles.recommendationItemHeader}>
                  <span className={styles.recommendationItemTitle}>
                    {rec.title}
                  </span>
                  {rec.potentialSavings > 0 && (
                    <span className={styles.recommendationItemSavings}>
                      +${rec.potentialSavings.toFixed(0)}
                    </span>
                  )}
                </div>
                <p className={styles.recommendationItemDescription}>
                  {rec.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};