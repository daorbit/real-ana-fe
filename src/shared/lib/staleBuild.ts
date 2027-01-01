const RELOADED_AT_KEY = "quantalog:stale-build-reload";
const RELOAD_GAP_MS = 5 * 60_000;
const REFRESH_TIMEOUT_MS = 3000;

const MISSING_FILE = /dynamically imported module|importing a module script failed|unable to preload css/i;
const FILE_URL = /https?:\/\/\S+|\/assets\/\S+/;

function lastReloadAt(): number | null {
  try {
    return Number(sessionStorage.getItem(RELOADED_AT_KEY) ?? 0);
  } catch {
    return null;
  }
}

export function canReloadForNewBuild(error: Error): boolean {
  if (!MISSING_FILE.test(error.message) || navigator.onLine === false) return false;
  const last = lastReloadAt();
  return last !== null && Date.now() - last > RELOAD_GAP_MS;
}

async function refreshCachedFile(error: Error): Promise<void> {
  const url = FILE_URL.exec(error.message)?.[0];
  if (!url) return;
  await fetch(url, { cache: "reload", signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS) }).catch(() => undefined);
}

export async function reloadForNewBuild(error: Error): Promise<void> {
  sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
  await refreshCachedFile(error);
  window.location.reload();
}
