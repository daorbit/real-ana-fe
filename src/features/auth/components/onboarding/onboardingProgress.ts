import type { Site } from "@/shared/types";

const PROGRESS_KEY = "quantalog_onboarding_progress";

export type OnboardingProgress = { workspaceId: string | null; name: string; site: Site | null };

export const EMPTY_PROGRESS: OnboardingProgress = { workspaceId: null, name: "", site: null };

export function readProgress(): OnboardingProgress {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PROGRESS_KEY) ?? "null") as Partial<OnboardingProgress> | null;
    if (!saved?.workspaceId) return EMPTY_PROGRESS;
    return { workspaceId: saved.workspaceId, name: saved.name ?? "", site: saved.site ?? null };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: OnboardingProgress): void {
  try {
    sessionStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    return;
  }
}

export function clearProgress(): void {
  try {
    sessionStorage.removeItem(PROGRESS_KEY);
  } catch {
    return;
  }
}
