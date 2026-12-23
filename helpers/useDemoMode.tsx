import { useSearchParams } from "react-router-dom";

/**
 * Hook to detect if the application is in demo mode.
 * Demo mode is activated by adding `?demo=true` to the URL.
 * 
 * When in demo mode, the application should bypass API calls and use
 * the mock data provided by `helpers/demoData`.
 */
export const useDemoMode = () => {
  const [searchParams] = useSearchParams();
  const isDemoMode = searchParams.get("demo") === "true";

  return { isDemoMode };
};