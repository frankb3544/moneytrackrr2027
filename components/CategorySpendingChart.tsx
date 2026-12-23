import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { getCategoryColor } from "../helpers/subscriptionCalendarEvents";
import { ChartContainer } from "./Chart";
import styles from "./CategorySpendingChart.module.css";

interface CategoryData {
  category: string;
  amount: number;
}

interface Props {
  data: CategoryData[];
  onCategoryClick?: (category: string) => void;
  className?: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    payload: {
      percentage: string;
    };
  }>;
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
};

const CustomTooltip = ({ active, payload }: TooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0];
    return (
      <div className={styles.tooltip}>
        <div className={styles.tooltipLabel}>{data.name}</div>
        <div className={styles.tooltipValue}>
          {formatCurrency(data.value)}
        </div>
        <div className={styles.tooltipPercentage}>
          {data.payload.percentage}% of total
        </div>
      </div>
    );
  }
  return null;
};

export const CategorySpendingChart = ({ data, onCategoryClick, className }: Props) => {
  if (!data || data.length === 0) {
    return (
      <div className={`${styles.emptyState} ${className || ""}`}>
        <p>No spending data available</p>
      </div>
    );
  }

  const totalAmount = data.reduce((sum, item) => sum + item.amount, 0);

  const chartData = data.map((item) => ({
    name: item.category.charAt(0).toUpperCase() + item.category.slice(1),
    value: item.amount,
    percentage: ((item.amount / totalAmount) * 100).toFixed(1),
  }));

  const chartConfig = data.reduce((config, item) => {
    config[item.category] = {
      label: item.category.charAt(0).toUpperCase() + item.category.slice(1),
      color: getCategoryColor(item.category),
    };
    return config;
  }, {} as Record<string, { label: string; color: string }>);

  const handlePieClick = (clickData: any) => {
if (onCategoryClick) {
const categoryIndex = chartData.findIndex(item => item.name === clickData.name);
if (categoryIndex >= 0 && data[categoryIndex]) {
onCategoryClick(data[categoryIndex].category);
}
}
};

const handleLegendClick = (legendData: any) => {
if (onCategoryClick && legendData.value) {
const categoryIndex = chartData.findIndex(item => item.name === legendData.value);
if (categoryIndex >= 0 && data[categoryIndex]) {
onCategoryClick(data[categoryIndex].category);
}
}
};

  return (
    <div className={`${styles.container} ${className || ""}`}>
      <ChartContainer config={chartConfig}>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            label={({ percentage }) => `${percentage}%`}
            onClick={handlePieClick}
            style={{ cursor: onCategoryClick ? "pointer" : "default" }}
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={getCategoryColor(data[index].category)}
              />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value, entry: any) => (
              <span className={styles.legendText}>
                {value} ({entry.payload.percentage}%)
              </span>
            )}
            onClick={handleLegendClick}
            wrapperStyle={{ cursor: onCategoryClick ? "pointer" : "default" }}
          />
        </PieChart>
      </ChartContainer>
    </div>
  );
};