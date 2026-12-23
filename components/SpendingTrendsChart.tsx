import React, { useMemo } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { TrendingUp } from "lucide-react";
import { useSpendingTrends } from "../helpers/useSpendingTrends";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "./Chart";
import { Skeleton } from "./Skeleton";
import styles from "./SpendingTrendsChart.module.css";

const chartConfig = {
  amount: {
    label: "Spending",
    color: "var(--primary)",
  },
};

export const SpendingTrendsChart: React.FC = () => {
  const { data, isLoading, isError } = useSpendingTrends();

  const chartData = useMemo(() => {
    if (!data?.trends) return [];
    
    return data.trends.map((item) => {
      // Parse 'YYYY-MM' to short month name 'Jan'
      let monthShort = item.month;
      try {
        const date = new Date(`${item.month}-01T12:00:00Z`);
        monthShort = new Intl.DateTimeFormat("en-US", { month: "short" }).format(date);
      } catch (e) {
        // Fallback
      }
      return {
        ...item,
        monthLabel: monthShort,
      };
    });
  }, [data]);

  const yAxisFormatter = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.iconWrapper}>
          <TrendingUp className={styles.icon} />
        </div>
        <h3 className={styles.title}>Spending Trends</h3>
      </div>
      
      <div className={styles.content}>
        {isLoading ? (
          <div className={styles.loadingContainer}>
            <Skeleton className={styles.skeletonChart} />
          </div>
        ) : isError ? (
          <div className={styles.errorContainer}>
            <p className={styles.errorText}>Failed to load spending trends.</p>
          </div>
        ) : chartData.length === 0 ? (
          <div className={styles.emptyContainer}>
            <p className={styles.emptyText}>No spending data available yet.</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig}>
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="fillAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-amount)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-amount)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="monthLabel"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={16}
              />
              <YAxis
                tickFormatter={yAxisFormatter}
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                width={60}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Area
                dataKey="amount"
                type="monotone"
                fill="url(#fillAmount)"
                fillOpacity={0.4}
                stroke="var(--color-amount)"
                strokeWidth={2}
              />
            </AreaChart>
          </ChartContainer>
        )}
      </div>
    </div>
  );
};