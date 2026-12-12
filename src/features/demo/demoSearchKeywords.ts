import type { SearchCompetingPages, SearchTrackedKeyword, SearchTrackedKeywords } from "@/shared/types";
import { DEMO_PROPERTY_URL } from "@/features/demo/demoSearchConsole";

const DAY = 86_400_000;

const TRACKED: Array<{ query: string; start: number; end: number; clicks: number; page: string }> = [
  { query: "acme analytics", start: 2.4, end: 1.3, clicks: 920, page: "/" },
  { query: "acme pricing", start: 9.8, end: 6.2, clicks: 214, page: "/pricing" },
  { query: "privacy friendly analytics", start: 18.5, end: 12.1, clicks: 64, page: "/features" },
  { query: "website analytics for agencies", start: 11.2, end: 14.6, clicks: 38, page: "/blog/launch" },
];

function isoDay(msAgo: number) {
  return new Date(Date.now() - msAgo).toISOString().slice(0, 10);
}

function wobble(seed: number, i: number) {
  return Math.sin(seed * 12.9898 + i * 0.7) * 0.6;
}

function keyword(item: (typeof TRACKED)[number], index: number, dailyDays: number): SearchTrackedKeyword {
  const daily = Array.from({ length: dailyDays }, (_, i) => {
    const t = dailyDays > 1 ? i / (dailyDays - 1) : 1;
    const position = Math.max(1, item.start + (item.end - item.start) * t + wobble(index + 1, i));
    return {
      date: isoDay((dailyDays - i) * DAY),
      position: Number(position.toFixed(1)),
      clicks: Math.round((item.clicks / dailyDays) * (0.7 + t * 0.6)),
    };
  });
  const impressions = Math.round(item.clicks / Math.max(0.01, 0.3 / item.end));
  return {
    query: item.query,
    addedAt: isoDay(40 * DAY),
    clicks: item.clicks,
    impressions,
    ctr: impressions ? item.clicks / impressions : 0,
    position: item.end,
    previousPosition: item.start,
    previousClicks: Math.round(item.clicks * (item.end < item.start ? 0.72 : 1.3)),
    page: new URL(item.page, DEMO_PROPERTY_URL).toString(),
    daily,
  };
}

export function demoSearchKeywords(days = 28): SearchTrackedKeywords {
  const dailyDays = Math.min(days, 90);
  return {
    days,
    type: "web",
    startDate: isoDay(days * DAY),
    endDate: isoDay(DAY),
    dailyDays,
    keywords: TRACKED.map((item, i) => keyword(item, i, dailyDays)),
    limit: 25,
    fetchedAt: new Date().toISOString(),
  };
}

export function demoSearchCompeting(days = 28): SearchCompetingPages {
  const page = (path: string) => new URL(path, DEMO_PROPERTY_URL).toString();
  const rows = [
    {
      query: "acme pricing",
      clicks: 214,
      impressions: 5800,
      pages: [
        { page: page("/pricing"), clicks: 168, impressions: 3900, position: 6.2, share: 0.67 },
        { page: page("/blog/launch"), clicks: 46, impressions: 1900, position: 9.4, share: 0.33 },
      ],
    },
    {
      query: "analytics api",
      clicks: 71,
      impressions: 2400,
      pages: [
        { page: page("/docs/api"), clicks: 44, impressions: 1300, position: 8.1, share: 0.54 },
        { page: page("/docs"), clicks: 27, impressions: 1100, position: 11.6, share: 0.46 },
      ],
    },
  ];
  return { days, type: "web", rows, total: rows.length, limited: false, fetchedAt: new Date().toISOString() };
}
