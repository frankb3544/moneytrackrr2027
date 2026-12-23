import { ReactNode, useEffect } from "react";
import { Helmet } from "react-helmet";
import { listenToPush } from "../helpers/pushClient";
import { useAuth } from "../helpers/useAuth";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "./Tooltip";
import { ThemeModeProvider } from "../helpers/themeMode";
import { SonnerToaster } from "./SonnerToaster";
import { ScrollToHashElement } from "./ScrollToHashElement";
import { AuthProvider } from "../helpers/useAuth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnMount: false,
      refetchOnWindowFocus: false,
    },
  },
});

const PushListener = () => {
  useEffect(() => {
    return listenToPush();
  }, []);
  
  return null;
};

export const GlobalContextProviders = ({
  children,
}: {
  children: ReactNode;
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      <Helmet>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#22c55e" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="MoneyTrackrr" />
        <link rel="apple-touch-icon" href="/_cdn/static/cb94ee03-d371-4eb5-847c-621aeeabbc97.png" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
        />
        <meta
          name="description"
          content="Track your subscriptions and recurring expenses with MoneyTrackrr"
        />
      </Helmet>
      <ThemeModeProvider>
        <ScrollToHashElement />
        <AuthProvider>
          <PushListener />
          <TooltipProvider>
            {children}
            <SonnerToaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeModeProvider>
    </QueryClientProvider>
  );
};
