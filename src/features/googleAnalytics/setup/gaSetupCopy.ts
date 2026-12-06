import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";

export type GaSetupAction = "connect" | "choose" | "retry" | null;

export type GaSetupCopy = {
  title: string;
  text: string;
  step: 0 | 1 | null;
  action: GaSetupAction;
  actionLabel: string;
};

const ASK_ADMIN = "Ask a workspace admin to connect it from Apps. Once it's set up, everyone here sees the same board.";

export function gaSetupCopy(source: GaSource, canAdmin: boolean): GaSetupCopy {
  switch (source.kind) {
    case "reconnect":
      return {
        title: "Reconnect Google Analytics",
        text: canAdmin
          ? source.message || "Google stopped sharing your GA4 data. Sign in again to keep your board up to date."
          : ASK_ADMIN,
        step: 0,
        action: canAdmin ? "connect" : null,
        actionLabel: "Sign in with Google",
      };
    case "choose":
      return {
        title: "Pick your GA4 property",
        text: canAdmin
          ? "Your Google account is connected. Choose the property this workspace should show."
          : ASK_ADMIN,
        step: 1,
        action: canAdmin ? "choose" : null,
        actionLabel: "Choose property",
      };
    case "not-configured":
      return {
        title: "Google Analytics isn't available here",
        text: "This Quantalog deployment has no Google credentials yet, so GA4 can't be connected.",
        step: null,
        action: null,
        actionLabel: "",
      };
    case "error":
      return {
        title: "Couldn't check your connection",
        text: "Quantalog couldn't read the Google Analytics status. Check your connection and try again.",
        step: null,
        action: "retry",
        actionLabel: "Try again",
      };
    default:
      return {
        title: "See your GA4 numbers in Quantalog",
        text: canAdmin
          ? "Connect Google Analytics to put users, sessions, channels, pages and live visitors on one board, next to the rest of your growth data."
          : ASK_ADMIN,
        step: 0,
        action: canAdmin ? "connect" : null,
        actionLabel: "Connect Google Analytics",
      };
  }
}
