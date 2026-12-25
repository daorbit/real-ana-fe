import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation, useNavigate, type Location } from "react-router-dom";
import { closeSettings, leaveSettings, openSettings, openSettingsPath, useOpenSettingsSection } from "@/app/settingsDialog";
import { settingsTarget } from "@/features/auth/components/settings/settingsSections";
import { useSettingsLinks } from "./useSettingsLinks";

const SettingsDialog = lazy(() => import("@/features/settings/SettingsDialog"));

export function SettingsOverlay({ location }: { location: Location | null }) {
  const page = useLocation();
  const navigate = useNavigate();
  const section = useOpenSettingsSection();
  const [wanted, setWanted] = useState(false);
  if (section && !wanted) setWanted(true);

  useSettingsLinks();

  useEffect(() => closeSettings, [page.pathname]);

  useEffect(() => {
    if (!location) return;
    if (openSettingsPath(`${location.pathname}${location.search}`)) {
      navigate(
        { pathname: page.pathname, search: page.search, hash: page.hash },
        { replace: true, state: page.state },
      );
    } else {
      navigate(settingsTarget(location.pathname, location.search), { replace: true });
    }
  }, [location, page, navigate]);

  if (!wanted) return null;

  return (
    <Suspense fallback={null}>
      <SettingsDialog section={section} onSelect={openSettings} onLeave={leaveSettings} />
    </Suspense>
  );
}
