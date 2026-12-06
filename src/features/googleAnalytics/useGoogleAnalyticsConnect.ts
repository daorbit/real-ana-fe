import { useOAuthPopup } from "@/shared/lib/useOAuthPopup";

const API_BASE = import.meta.env.VITE_API_BASE ?? "";

const REASON_TEXT: Record<string, string> = {
  not_signed_in: "Your session could not be verified. Sign in again, then retry.",
  not_configured: "Google Analytics is not set up on this deployment yet. Ask an administrator to add the Google credentials.",
  demo: "Google Analytics cannot be connected from a demo session.",
  no_access: "You need admin access to this workspace to connect Google Analytics.",
  plan_required: "This workspace has no active plan. Choose a plan to connect Google Analytics.",
  invalid_state: "That connection attempt expired. Please try again.",
  missing_code: "Google did not return an authorisation code. Please try again.",
  denied: "You cancelled the Google authorisation.",
  no_refresh_token: "Google did not finish granting long-term access. Please try again.",
  scope_declined: "Google Analytics access was not granted. Tick the Analytics permission on Google's consent screen.",
  google_failed: "Google could not complete the connection. Please try again.",
  save_failed: "The connection could not be saved. Please try again.",
};

export function useGoogleAnalyticsConnect(workspaceId: string | undefined, onConnected?: () => void) {
  return useOAuthPopup({
    source: "quantalog-google-analytics",
    buildUrl: () =>
      workspaceId ? `${API_BASE}/api/auth/google-analytics?workspaceId=${encodeURIComponent(workspaceId)}` : null,
    reasonText: REASON_TEXT,
    successMessage: "Google Analytics connected",
    cancelledMessage: "Google Analytics connection cancelled",
    fallbackError: "Could not connect Google Analytics. Please try again.",
    onDone: onConnected,
  });
}
