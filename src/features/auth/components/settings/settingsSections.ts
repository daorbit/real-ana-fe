import { BellRing, LifeBuoy, ListChecks, Palette, PanelLeft, ShieldCheck, Stamp, UserRound, UsersRound } from "lucide-react";
import { APPS_PATH } from "@/features/integrations/lib/appsPath";
import { DOCS_SLUGS, type DocsSlug } from "@/shared/lib/docsSlugs";

export type SettingsSectionId =
  | "profile"
  | "security"
  | "notifications"
  | "appearance"
  | "members"
  | "branding"
  | "sidebar"
  | "useCases"
  | "help";

export interface SettingsSection {
  id: SettingsSectionId;
  scope: "account" | "workspace" | "help";
  labelKey: string;
  label: string;
  description: string;
  keywords: string;
  icon: typeof UserRound;
  docsPath?: DocsSlug;
}

export const SETTINGS_SECTIONS: SettingsSection[] = [
  {
    id: "profile",
    scope: "account",
    labelKey: "settings.tabInfo",
    label: "Profile",
    description: "Your name, photo, contact details and how dates are shown.",
    keywords: "account avatar email mobile phone timezone date format",
    icon: UserRound,
  },
  {
    id: "security",
    scope: "account",
    labelKey: "settings.tabSecurity",
    label: "Security",
    description: "Password, two-factor authentication and screen lock.",
    keywords: "password 2fa sessions devices activity delete account",
    icon: ShieldCheck,
  },
  {
    id: "notifications",
    scope: "account",
    labelKey: "settings.tabNotifications",
    label: "Notifications",
    description: "Choose what we notify you about and where.",
    keywords: "push browser alerts bell",
    icon: BellRing,
  },
  {
    id: "appearance",
    scope: "account",
    labelKey: "settings.tabAppearance",
    label: "Appearance",
    description: "Theme, colours and layout of your dashboard.",
    keywords: "dark light mode background language translate",
    icon: Palette,
  },
  {
    id: "members",
    scope: "workspace",
    labelKey: "nav.members",
    label: "Members",
    description: "Who can reach this workspace, and what they can do.",
    keywords: "team people invite roles access",
    icon: UsersRound,
    docsPath: DOCS_SLUGS.workspaceMembers,
  },
  {
    id: "branding",
    scope: "workspace",
    labelKey: "nav.branding",
    label: "Branding",
    description: "How your business looks on forms, payment windows, the public dashboard and embedded widgets.",
    keywords: "logo brand colour color business name watermark",
    icon: Stamp,
    docsPath: DOCS_SLUGS.branding,
  },
  {
    id: "sidebar",
    scope: "workspace",
    labelKey: "settings.tabSidebar",
    label: "Sidebar",
    description: "Pin pages, hide the rest and add links to your other tools. Everyone in the workspace shares it.",
    keywords: "navigation custom links menu",
    icon: PanelLeft,
  },
  {
    id: "useCases",
    scope: "workspace",
    labelKey: "settings.tabUseCases",
    label: "Use cases",
    description: "What this workspace is for. It decides which pages come first.",
    keywords: "setup checklist",
    icon: ListChecks,
  },
  {
    id: "help",
    scope: "help",
    labelKey: "nav.help",
    label: "Help & support",
    description: "Book a call, contact support, request a feature and read the legal pages.",
    keywords: "demo terms privacy dpa version why quantalog",
    icon: LifeBuoy,
  },
];

const SETTINGS_ROOT = "/app/settings";

export const settingsPath = (id: SettingsSectionId) => `${SETTINGS_ROOT}/${id}`;

const SECTION_PAGES: Partial<Record<string, SettingsSectionId>> = {
  "/app/members": "members",
  "/app/branding": "branding",
};

const ALIASES: Partial<Record<string, string>> = {
  info: settingsPath("profile"),
  billing: "/app/billing",
  connections: APPS_PATH,
};

const trimSlash = (pathname: string) => pathname.replace(/\/+$/, "");

export function findSettingsSection(id: string | null | undefined): SettingsSection | undefined {
  return SETTINGS_SECTIONS.find((s) => s.id === id);
}

export function isSettingsPath(pathname: string): boolean {
  const path = trimSlash(pathname);
  return path === SETTINGS_ROOT || path.startsWith(`${SETTINGS_ROOT}/`) || Boolean(SECTION_PAGES[path]);
}

export function settingsSectionFromPath(pathname: string): SettingsSection | undefined {
  return pathname.startsWith(`${SETTINGS_ROOT}/`)
    ? findSettingsSection(pathname.slice(SETTINGS_ROOT.length + 1))
    : undefined;
}

function pathForRequest(requested: string | null | undefined): string {
  const section = findSettingsSection(requested);
  if (section) return settingsPath(section.id);
  return (requested && ALIASES[requested]) || settingsPath("profile");
}

export function settingsTarget(pathname: string, search: string): string {
  const path = trimSlash(pathname);
  const sectionPage = SECTION_PAGES[path];
  if (sectionPage) return `${settingsPath(sectionPage)}${search}`;

  const requested = path.slice(SETTINGS_ROOT.length + 1);
  if (requested) return `${pathForRequest(requested)}${search}`;

  const params = new URLSearchParams(search);
  const legacy = params.get("instagram") ? "connections" : params.get("tab");
  params.delete("tab");
  const query = params.toString();
  return `${pathForRequest(legacy)}${query ? `?${query}` : ""}`;
}
