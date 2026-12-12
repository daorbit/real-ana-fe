import type { UseCaseId } from "@/shared/types";
import type { NavGroup } from "@/app/shell/navItems";
import { LINKS_HEADING_KEY, PINNED_HEADING_KEY } from "@/app/shell/applyNavPrefs";

const FIRST_FOR: Record<UseCaseId, string[]> = {
  traffic: ["/app/search-visibility", "/app/google-analytics", "/app/goals", "/app/growth-radar"],
  seo: ["/app/search-visibility", "/app/seo", "/app/compare"],
  leads: ["/app/lead-capture", "/app/bookings", "/app/lead-sources", "/app/growth-radar"],
  conversion: ["/app/goals", "/app/funnels", "/app/experiments", "/app/popups"],
  social: ["/app/social", "/app/media"],
  reviews: ["/app/reviews"],
  email: ["/app/lead-capture", "/app/campaigns"],
  invoices: ["/app/lead-capture", "/app/invoices"],
  agency: ["/app/reports", "/app/seo", "/app/search-visibility"],
  team: ["/app/tasks", "/app/insights"],
};

const KEEP_ORDER = new Set([PINNED_HEADING_KEY, LINKS_HEADING_KEY]);

export function orderForUseCases(groups: NavGroup[], useCases: UseCaseId[]): NavGroup[] {
  if (!useCases.length) return groups;
  const first = new Set(useCases.flatMap((u) => FIRST_FOR[u]));
  return groups.map((group) => {
    if (KEEP_ORDER.has(group.headingKey)) return group;
    const lead = group.items.filter((item) => first.has(item.to));
    if (!lead.length) return group;
    return { ...group, items: [...lead, ...group.items.filter((item) => !first.has(item.to))] };
  });
}
