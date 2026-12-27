export type SourceId = "google-analytics" | "search-console" | "script";

export type SourceDef = { id: SourceId; name: string; text: string; logo?: string };

export const SOURCES: SourceDef[] = [
  {
    id: "google-analytics",
    name: "Google Analytics",
    text: "Visitors, channels and pages from your GA4",
    logo: "/brands/google-analytics.svg",
  },
  {
    id: "search-console",
    name: "Google Search Console",
    text: "The searches that bring you clicks",
    logo: "/brands/google-search-console.svg",
  },
  {
    id: "script",
    name: "Quantalog script",
    text: "Not using Google? Add one line to your site",
  },
];

export function parseSource(value: string | null): SourceId | null {
  return SOURCES.find((source) => source.id === value)?.id ?? null;
}

export const CONNECT_DATA_PATH = "/app/onboarding?mode=connect";

export function connectPath(source: SourceId): string {
  return `${CONNECT_DATA_PATH}&step=connect&source=${source}`;
}
