import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { appsPath } from "@/features/integrations/lib/appsPath";

export function useOpenAppSetup(appId: string) {
  const navigate = useNavigate();
  const connect = useCallback(() => navigate(appsPath(appId)), [navigate, appId]);
  return { connect, connecting: false };
}
