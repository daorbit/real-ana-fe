import dayjs from "dayjs";
import { demoDrift } from "@/features/demo/demoDrift";
import { demoStats } from "@/features/demo/demoStats";
import type { HomeDay, HomeHour, HomeVisit, HomeWeek, HomeWeekDay } from "@/shared/types";

const COUNTRY_SHARES: [string, number][] = [
  ["US", 0.34], ["IN", 0.24], ["GB", 0.13], ["DE", 0.09], ["CA", 0.07], ["FR", 0.05], ["AU", 0.04], ["BR", 0.04],
];
const PAGES = ["/", "/pricing", "/docs", "/blog/launch", "/features", "/about"];
const SOURCES = ["google.com", "", "linkedin.com", "chatgpt.com", "x.com", "github.com"];
const HOUR_SHAPE = [
  0.2, 0.15, 0.12, 0.12, 0.15, 0.25, 0.4, 0.6, 0.85, 1.1, 1.3, 1.35,
  1.25, 1.2, 1.3, 1.35, 1.25, 1.1, 0.95, 0.9, 0.8, 0.65, 0.45, 0.3,
];
const HOURLY_VISITORS = 58;
const LATEST = 16;
const MINUTES_APART = 11;

function hourCells(currentHour: number): HomeHour[] {
  return HOUR_SHAPE.slice(0, currentHour + 1).flatMap((shape, hour) =>
    COUNTRY_SHARES.map(([country, share]) => ({
      hour,
      country,
      visitors: Math.round(HOURLY_VISITORS * shape * share * demoDrift(hour + share * 10, 0.2)),
    })).filter((cell) => cell.visitors > 0),
  );
}

function shares(total: number, count: number): number[] {
  const raw = Array.from({ length: count }, (_, i) => 0.62 ** i);
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((value) => Math.max(1, Math.round((value / sum) * total)));
}

function latestVisits(): HomeVisit[] {
  return Array.from({ length: LATEST }, (_, i) => ({
    id: `demo-${i}`,
    at: dayjs().subtract(i * MINUTES_APART + 2, "minute").toISOString(),
    country: COUNTRY_SHARES[(i * 3) % COUNTRY_SHARES.length][0],
    source: SOURCES[(i * 2) % SOURCES.length],
    page: PAGES[(i * 5) % PAGES.length],
    views: 1 + ((i * 7) % 4),
  }));
}

export function demoHomeDay(): HomeDay {
  const hour = dayjs().hour();
  const hours = hourCells(hour);
  const visitors = hours.reduce((sum, cell) => sum + cell.visitors, 0);

  return {
    hour,
    visitors,
    previousVisitors: Math.round(visitors / 1.09),
    hours,
    pages: shares(visitors, PAGES.length).map((count, i) => ({
      key: PAGES[i],
      visitors: count,
      stayed: Math.round(count * (0.58 - i * 0.05)),
      sources: SOURCES.slice(0, 4 - Math.floor(i / 2)),
    })),
    sources: shares(visitors, SOURCES.length).map((count, i) => ({
      key: SOURCES[i],
      visitors: count,
      stayed: Math.round(count * (0.52 - i * 0.04)),
      pages: PAGES.slice(0, PAGES.length - i),
    })),
    latest: latestVisits(),
  };
}

export function demoHomeWeek(): HomeWeek {
  const stats = demoStats("7d");
  const today = dayjs();

  const days: HomeWeekDay[] = stats.timeseries.map((point, i, all) => ({
    date: today.subtract(all.length - 1 - i, "day").format("YYYY-MM-DD"),
    visitors: point.visitors,
    pageviews: point.views,
    visitMs: point.avgSessionMs ?? 0,
    bounceRate: point.bounceRate ?? 0,
  }));

  return {
    totals: {
      visitors: stats.visitors,
      pageviews: stats.pageviews,
      visitMs: stats.avgSessionMs,
      bounceRate: stats.bounceRate,
    },
    previous: {
      visitors: stats.comparison.visitors,
      pageviews: stats.comparison.pageviews,
      visitMs: stats.comparison.avgSessionMs,
      bounceRate: stats.comparison.bounceRate,
    },
    days,
    previousDays: days.map((day, i) => ({
      date: today.subtract(days.length * 2 - 1 - i, "day").format("YYYY-MM-DD"),
      visitors: Math.round(day.visitors * (0.86 + ((i * 3) % 5) * 0.03)),
      pageviews: Math.round(day.pageviews * (0.84 + ((i * 2) % 5) * 0.03)),
      visitMs: Math.round(day.visitMs * (0.9 + ((i * 3) % 4) * 0.03)),
      bounceRate: Math.round(day.bounceRate * (1.02 + ((i * 2) % 3) * 0.04)),
    })),
    hours: stats.heatmap,
    devices: stats.devices.map((device) => ({ ...device, key: device.key.toLowerCase() })),
    visitorSplit: stats.visitorSplit,
  };
}
