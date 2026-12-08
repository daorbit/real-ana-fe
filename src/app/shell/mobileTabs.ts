import type { ComponentType } from "react";
import { AnalyticsNavIcon, HomeNavIcon, RankLabNavIcon } from "./navIcons";

export type MobileTab = {
  to: string;
  labelKey: string;
  label: string;
  icon?: ComponentType<{ size?: number }>;
  image?: string;
  exact?: boolean;
};

export const MOBILE_TABS: MobileTab[] = [
  { to: "/app", labelKey: "nav.home", label: "Home", icon: HomeNavIcon, exact: true },
  { to: "/app/analytics", labelKey: "nav.analytics", label: "Analytics", icon: AnalyticsNavIcon },
  { to: "/app/search-visibility", labelKey: "nav.visibilityShort", label: "Visibility", image: "/brands/google-search-console.svg" },
  { to: "/app/google-analytics", labelKey: "nav.googleAnalytics", label: "Google Analytics", image: "/brands/google-analytics.svg" },
  { to: "/app/seo", labelKey: "nav.seo", label: "SEO", icon: RankLabNavIcon },
];

export const MOBILE_TAB_PATHS = new Set(MOBILE_TABS.map((tab) => tab.to));
