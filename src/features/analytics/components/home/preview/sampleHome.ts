import type { HomeSearch } from "@/features/analytics/hooks/useHomeSearch";
import { searchWeeks } from "@/features/analytics/lib/searchWeeks";
import { demoHomeDay, demoHomeWeek } from "@/features/demo/demoHome";
import { DEMO_PROPERTY_URL, demoSearchPerformance } from "@/features/demo/demoSearchConsole";

const SEARCH_DAYS = 28;

function sampleSearch(): HomeSearch {
  return {
    source: {
      kind: "ready",
      workspaceId: "",
      siteId: "",
      siteName: "",
      propertyUrl: DEMO_PROPERTY_URL,
      days: SEARCH_DAYS,
    },
    weeks: searchWeeks(demoSearchPerformance(SEARCH_DAYS)),
    loading: false,
    failure: null,
    retry: () => undefined,
  };
}

export function sampleHome() {
  return { day: demoHomeDay(), week: demoHomeWeek(), search: sampleSearch() };
}
