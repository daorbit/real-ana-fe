import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";

export type GaSetupAction = "setup" | "retry" | null;

export type GaSetupCopy = {
  title: string;
  text: string;
  action: GaSetupAction;
};

const ASK_ADMIN = "Ask a workspace admin to connect it. Once it's set up, everyone here sees the same board.";

export function gaSetupCopy(source: GaSource, canAdmin: boolean): GaSetupCopy {
  switch (source.kind) {
    case "reconnect":
      return {
        title: "Quantalog lost access to GA4",
        text: canAdmin
          ? source.message || "Check that Quantalog's email still has Viewer access to your GA4 property."
          : ASK_ADMIN,
        action: canAdmin ? "setup" : null,
      };
    case "choose":
      return {
        title: "Pick your GA4 property",
        text: canAdmin ? "Paste the GA4 property ID this workspace should show." : ASK_ADMIN,
        action: canAdmin ? "setup" : null,
      };
    case "not-configured":
      return {
        title: "Google Analytics isn't available here",
        text: "This Quantalog deployment has no Google service account yet, so GA4 can't be connected.",
        action: null,
      };
    case "error":
      return {
        title: "Couldn't check your connection",
        text: "Quantalog couldn't read the Google Analytics status. Check your connection and try again.",
        action: "retry",
      };
    default:
      return {
        title: "See your GA4 numbers in Quantalog",
        text: canAdmin
          ? "Users, sessions, channels, pages and live visitors from Google Analytics, on one board next to the rest of your growth data."
          : ASK_ADMIN,
        action: canAdmin ? "setup" : null,
      };
  }
}
