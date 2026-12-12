import { num } from "@/shared/lib";
import { percentDelta } from "@/shared/lib/format";
import type { GoogleAnalyticsOverview } from "@/shared/types";

const SAME_BAND = 2;

function versus(current: number, previous: number | undefined): string {
  const delta = percentDelta(current, previous);
  if (delta === null) return "";
  if (Math.abs(delta) < SAME_BAND) return ", about the same as the period before";
  return `, ${Math.abs(delta)}% ${delta > 0 ? "more" : "fewer"} than the period before`;
}

function shareOf(count: number, total: number): number {
  return total ? Math.round((count / total) * 100) : 0;
}

export function summarySentences(overview: GoogleAnalyticsOverview, filtered: boolean): string[] {
  const { totals, previous } = overview;
  if (!totals.users && !totals.sessions) return [];
  const who = filtered ? "visitors matching your filters" : "people";
  const sentences = [`${num(totals.users)} ${who} visited${versus(totals.users, previous?.users)}.`];

  const channel = overview.channels[0];
  if (channel && totals.sessions) {
    sentences.push(`Most visits came from ${channel.key} (${shareOf(channel.count, totals.sessions)}% of sessions).`);
  }
  const page = overview.pages[0];
  if (page) sentences.push(`The most viewed page was ${page.key}, with ${num(page.views)} views.`);
  const country = overview.countries[0];
  if (country && overview.countries.length > 1) {
    sentences.push(`${country.key} sent the most visitors (${shareOf(country.count, totals.users)}%).`);
  }
  if (totals.keyEvents > 0) {
    sentences.push(`They completed ${num(totals.keyEvents)} key events${versus(totals.keyEvents, previous?.keyEvents)}.`);
  }
  return sentences;
}
