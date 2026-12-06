import { useOpenAppSetup } from "@/features/integrations/hooks/useOpenAppSetup";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";

export function useGoogleAnalyticsConnect() {
  return useOpenAppSetup(GA_APP_ID);
}
