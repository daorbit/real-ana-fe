import { sourceName } from "@/features/googleAnalytics/quantalog/gaLeadChannel";
import type { HomeDay } from "@/shared/types";

const DIRECT = "Direct";

const SOURCE_LOGOS: Record<string, string> = {
  Google: "/brands/google-search-console.svg",
  LinkedIn: "/services/linkedin.svg",
  ChatGPT: "/apps/openai-chatgpt.svg",
  Instagram: "/services/instagram.svg",
  Facebook: "/services/facebook.svg",
  X: "/services/x.svg",
  YouTube: "/services/youtube.svg",
  TikTok: "/services/tiktok.svg",
  WhatsApp: "/services/whatsapp.svg",
  Telegram: "/services/telegram.svg",
  Email: "/services/email.svg",
  "github.com": "/services/github.svg",
  "claude.ai": "/apps/claude.svg",
  "gemini.google.com": "/apps/gemini.svg",
};

export function trafficSource(key: string): string {
  if (key === "gemini.google.com") return key;
  return key ? sourceName(key) : DIRECT;
}

export function sourceLogo(name: string): string | null {
  return SOURCE_LOGOS[name] ?? null;
}

export const isDirect = (name: string) => name === DIRECT;

export function sourceNames(keys: string[]): string[] {
  return [...new Set(keys.map(trafficSource))];
}

export type SourceRow = { name: string; visitors: number; stayed: number; pages: number };

export function mergedSources(sources: HomeDay["sources"]): SourceRow[] {
  const merged = new Map<string, { visitors: number; stayed: number; pages: Set<string> }>();
  for (const row of sources) {
    const name = trafficSource(row.key);
    const entry = merged.get(name) ?? { visitors: 0, stayed: 0, pages: new Set<string>() };
    entry.visitors += row.visitors;
    entry.stayed += row.stayed;
    row.pages.forEach((page) => entry.pages.add(page));
    merged.set(name, entry);
  }
  return [...merged]
    .map(([name, entry]) => ({ name, visitors: entry.visitors, stayed: entry.stayed, pages: entry.pages.size }))
    .sort((a, b) => b.visitors - a.visitors);
}

export function pageName(path: string): string {
  return path === "/" ? "Homepage" : path;
}

export function stayedText(stayed: number, visitors: number): string {
  if (stayed === 0) return "Left after one page";
  if (stayed === visitors) return visitors === 1 ? "Read more pages" : `All ${visitors} read more`;
  return `${stayed} of ${visitors} read more`;
}
