import { getCategoryColor } from "../helpers/subscriptionCalendarEvents";
import styles from "./SpendingBreakdownCard.module.css";

interface CategoryData {
  category: string;
  amount: number;
}

interface Props {
  data: CategoryData[];
  onCategoryClick?: (category: string) => void;
  className?: string;
}

export const SpendingBreakdownCard = ({ data, onCategoryClick, className }: Props) => {
  if (!data || data.length === 0) {
    return (
      <div className={`${styles.emptyState} ${className || ""}`}>
        <p>No spending data available</p>
      </div>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const sortedData = [...data].sort((a, b) => b.amount - a.amount);

  const handleCategoryClick = (category: string) => {
    if (onCategoryClick) {
      onCategoryClick(category);
    }
  };

  return (
    <div className={`${styles.container} ${className || ""}`}>
      {sortedData.map((item) => {
        const percentage = (item.amount / totalAmount) * 100;
        const categoryColor = getCategoryColor(item.category);

        return (
          <div
            key={item.category}
            className={`${styles.categoryRow} ${onCategoryClick ? styles.clickable : ""}`}
            onClick={() => handleCategoryClick(item.category)}
          >
            <div className={styles.categoryInfo}>
              <div
                className={styles.categoryDot}
                style={{ backgroundColor: categoryColor }}
              />
              <span className={styles.categoryName}>
                {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
              </span>
            </div>
            <div className={styles.categoryStats}>
              <span className={styles.categoryAmount}>
                {formatCurrency(item.amount)}
              </span>
              <span className={styles.categoryPercentage}>
                {percentage.toFixed(1)}%
              </span>
            </div>
            <div className={styles.progressBar}>
              <div
                className={styles.progressFill}
                style={{
                  width: `${percentage}%`,
                  backgroundColor: categoryColor,
                }}
              />
            </div>
          </div>
        );
      })}
      <div className={styles.totalRow}>
        <span className={styles.totalLabel}>Total Monthly Spend</span>
        <span className={styles.totalAmount}>{formatCurrency(totalAmount)}</span>
      </div>
    </div>
  );
};