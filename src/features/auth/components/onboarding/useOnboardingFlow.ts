import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { clearPlanIntent, readPlanIntent } from "@/features/billing/lib/planIntent";
import { parseSource, type SourceId } from "@/features/connectData/lib/sources";
import { useSites } from "@/features/workspace";
import { useWorkspace } from "@/features/workspace/context";
import { ADD_SITE_PATH, WORKSPACES_PATH } from "@/features/workspace/paths";
import { WELCOME_PENDING_KEY } from "@/shared/ui/welcomePending";
import type { Site } from "@/shared/types";
import {
  EMPTY_PROGRESS,
  clearProgress,
  readProgress,
  saveProgress,
  type OnboardingProgress,
} from "./onboardingProgress";
import { useSaveWorkspace } from "./useSaveWorkspace";

const PAGE = "/app/onboarding";
const HOME = "/app";
const BILLING = "/app/billing";
const SKIPPED_KEY = "quantalog_onboarding_skipped";

export function useOnboardingFlow() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const mode = params.get("mode");
  const standalone = mode === "connect";
  const { active, workspaces, loading, setActive, refresh } = useWorkspace();

  const [progress, setProgress] = useState(() => (standalone ? EMPTY_PROGRESS : readProgress()));
  const { save, saving } = useSaveWorkspace((next: OnboardingProgress) => {
    if (next.workspaceId && next.workspaceId !== progress.workspaceId) setActive(next.workspaceId);
    setProgress(next);
    saveProgress(next);
  });

  const workspaceId = standalone ? (active?._id ?? null) : progress.workspaceId;
  const { sites: loadedSites, lastUpdated } = useSites(workspaceId ?? undefined);
  const site: Site | null = standalone
    ? (loadedSites.find((item) => item.platform !== "app" && item.domain) ?? null)
    : (loadedSites.find((item) => item.siteId === progress.site?.siteId) ?? progress.site);
  const sites = useMemo(() => (loadedSites.length || !site ? loadedSites : [site]), [loadedSites, site]);

  const pathFor = (step: "workspace" | "connect", source?: SourceId) => {
    const search = new URLSearchParams();
    if (mode) search.set("mode", mode);
    search.set("step", step);
    if (source) search.set("source", source);
    return `${PAGE}?${search.toString()}`;
  };

  const leave = (path: string, welcome: boolean) => {
    if (welcome) localStorage.setItem(WELCOME_PENDING_KEY, "1");
    clearProgress();
    nav(path, { replace: true });
  };

  const finish = async (created: string | null = workspaceId) => {
    if (standalone) return nav(HOME, { replace: true });
    if (created && !workspaces.some((workspace) => workspace._id === created)) await refresh();
    localStorage.removeItem(SKIPPED_KEY);
    const chosenPlan = readPlanIntent();
    clearPlanIntent();
    leave(chosenPlan ? `${BILLING}?cycle=${chosenPlan.cycle}` : HOME, true);
  };

  const skip = () => {
    if (standalone) return nav(HOME, { replace: true });
    localStorage.setItem(SKIPPED_KEY, "1");
    leave(mode === "workspace" && !workspaceId ? WORKSPACES_PATH : HOME, Boolean(workspaceId));
  };

  const submitWorkspace = async (name: string, domain: string) => {
    const saved = await save(progress, name, domain);
    if (!saved) return;
    if (saved.site) nav(pathFor("connect"));
    else await finish(saved.workspaceId);
  };

  const connecting = standalone || (params.get("step") === "connect" && Boolean(workspaceId && site));
  const source = connecting ? parseSource(params.get("source")) : null;
  const pending = standalone && (loading || (Boolean(active) && !site && !lastUpdated));

  const redirect = () => {
    if (pending) return null;
    if (standalone) {
      if (!active) return HOME;
      return site ? null : ADD_SITE_PATH;
    }
    return !mode && !progress.workspaceId && workspaces.length > 0 ? HOME : null;
  };

  const onBack = !connecting
    ? undefined
    : standalone
      ? () => nav(HOME)
      : () => nav(source ? pathFor("connect") : pathFor("workspace"));

  return {
    standalone,
    pending,
    redirect: redirect(),
    step: connecting ? ("connect" as const) : ("workspace" as const),
    source,
    workspaceId,
    site,
    sites,
    progress,
    saving,
    submitWorkspace,
    hrefFor: (next: SourceId) => pathFor("connect", next),
    onBack,
    onSourceDone: () => (standalone ? nav(HOME, { replace: true }) : nav(pathFor("connect"))),
    finish,
    skip,
  };
}
