import { api } from "@/app/store/api";
import type { AppDispatch } from "@/app/store";
import { hasSession, isDemoSession } from "@/shared/lib/sessionHint";
import { ACTIVE_WORKSPACE_KEY } from "@/features/workspace/context";
import { ALL_SITES } from "@/features/analytics/lib/siteScope";
import { browserTimeZone } from "@/shared/lib/timeZone";
import { isSettingsPath } from "@/features/auth/components/settings/settingsSections";

const HOME_PATHS = new Set(["/", "/app", "/app/"]);

function rememberedWorkspace(): string | null {
  try {
    return localStorage.getItem(ACTIVE_WORKSPACE_KEY);
  } catch {
    return null;
  }
}

export function prefetchBootData({ dispatch }: { dispatch: AppDispatch }): void {
  if (!hasSession() || isDemoSession()) return;
  const { pathname } = window.location;
  if (pathname !== "/" && !pathname.startsWith("/app")) return;

  dispatch(api.util.prefetch("getWorkspaces", undefined, {}));
  dispatch(api.util.prefetch("getNotificationCount", undefined, {}));

  const workspaceId = rememberedWorkspace();
  if (!workspaceId) return;

  prefetchWorkspaceData(dispatch, workspaceId, pathname);
}

export function prefetchWorkspaceData(dispatch: AppDispatch, workspaceId: string, pathname: string): void {
  dispatch(api.util.prefetch("getWorkspaceTheme", workspaceId, {}));
  if (!HOME_PATHS.has(pathname) && !isSettingsPath(pathname)) return;

  const sites = ALL_SITES;
  dispatch(api.util.prefetch("getHomeDay", { workspaceId, timeZone: browserTimeZone() }, {}));
  dispatch(api.util.prefetch("getLive", { workspaceId, sites }, {}));
  dispatch(api.util.prefetch("getSites", workspaceId, {}));
}
