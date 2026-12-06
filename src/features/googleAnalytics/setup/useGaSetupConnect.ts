import { useCallback } from "react";
import { useDispatch } from "react-redux";
import { api, type AppDispatch } from "@/app/store";
import { useGoogleAnalyticsConnect } from "@/features/googleAnalytics/useGoogleAnalyticsConnect";

export function useGaSetupConnect(workspaceId: string | undefined) {
  const dispatch = useDispatch<AppDispatch>();
  const refresh = useCallback(() => {
    dispatch(api.util.invalidateTags(["GoogleAnalytics", "GoogleAnalyticsReport"]));
  }, [dispatch]);
  const popup = useGoogleAnalyticsConnect(workspaceId, refresh);
  return { connect: popup.connect, connecting: popup.connecting, refresh };
}
