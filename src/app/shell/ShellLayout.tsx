import { useEffect } from "react";
import { useLocation, useOutlet, type Location } from "react-router-dom";
import { ErrorBoundary } from "@/shared/ui/ErrorBoundary";
import { prefetchCommonRoutes } from "@/app/routePrefetch";
import { useDismissOnFrameFocus } from "@/shared/hooks/useDismissOnFrameFocus";
import { ShellFrame } from "../AppShell";
import { SettingsOverlay } from "./SettingsOverlay";

export function ShellLayout({ settings }: { settings: Location | null }) {
  const outlet = useOutlet();
  const { pathname } = useLocation();

  useEffect(() => prefetchCommonRoutes(), []);
  useDismissOnFrameFocus();

  return (
    <>
      <ShellFrame>
        <ErrorBoundary variant="route" resetKey={pathname}>
          {outlet}
        </ErrorBoundary>
      </ShellFrame>
      <SettingsOverlay location={settings} />
    </>
  );
}
