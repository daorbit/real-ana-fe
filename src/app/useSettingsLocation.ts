import { useState } from "react";
import { useLocation, type Location } from "react-router-dom";
import { isSettingsPath } from "@/features/auth/components/settings/settingsSections";

const HOME: Location = { pathname: "/app", search: "", hash: "", state: null, key: "default" };

function canSitBehindSettings(pathname: string): boolean {
  return (
    (pathname === "/app" || pathname.startsWith("/app/")) &&
    !pathname.startsWith("/app/onboarding") &&
    !pathname.endsWith("/print")
  );
}

export function useSettingsLocation(): { page: Location; settings: Location | null } {
  const location = useLocation();
  const inSettings = isSettingsPath(location.pathname);
  const [behind, setBehind] = useState(HOME);

  if (!inSettings && behind !== location && canSitBehindSettings(location.pathname)) setBehind(location);

  return inSettings ? { page: behind, settings: location } : { page: location, settings: null };
}
