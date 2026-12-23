import { useQuery } from "@tanstack/react-query";
import {
  getSpendingTrends,
  OutputType,
} from "../endpoints/subscriptions/spending-trends_GET.schema";

export const SPENDING_TRENDS_QUERY_KEY = ["subscriptions", "spending-trends"] as const;

export const useSpendingTrends = () => {
  return useQuery<OutputType, Error>({
    queryKey: SPENDING_TRENDS_QUERY_KEY,
    queryFn: () => getSpendingTrends(),
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });
};