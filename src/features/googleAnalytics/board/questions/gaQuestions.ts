import type { LucideIcon } from "lucide-react";
import { BadgeDollarSign, Clock, Coins, FileText, Gauge, Globe, Megaphone, MousePointerClick, Signpost } from "lucide-react";
import { GA_CATALOG_BY_ID, type GaSpan, type GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { specFromCatalog, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";

type QuestionWidget = { id: string; span: GaSpan; view?: GaView };

export type GaQuestion = {
  id: string;
  question: string;
  answer: string;
  icon: LucideIcon;
  widgets: QuestionWidget[];
};

export const GA_QUESTIONS: GaQuestion[] = [
  {
    id: "health",
    question: "How is my site doing?",
    answer: "Visitors, sessions and key events, and how they moved day by day.",
    icon: Gauge,
    widgets: [
      { id: "keyMetrics", span: 4 },
      { id: "dailyVisits", span: 4 },
    ],
  },
  {
    id: "money",
    question: "Which visits turn into leads and money?",
    answer: "GA4 visits beside your Quantalog leads, revenue and Google Search clicks. GA4 alone can't show this.",
    icon: Coins,
    widgets: [
      { id: "revenueSources", span: 4 },
      { id: "revenuePages", span: 4 },
      { id: "searchPages", span: 4 },
    ],
  },
  {
    id: "sources",
    question: "Where do my visitors come from?",
    answer: "Channels, the sites sending traffic and visits from AI assistants.",
    icon: Signpost,
    widgets: [
      { id: "channels", span: 2 },
      { id: "sourceMedium", span: 2 },
      { id: "aiReferrals", span: 2 },
      { id: "firstChannel", span: 2 },
    ],
  },
  {
    id: "pages",
    question: "Which pages work best?",
    answer: "Your most viewed pages, where visits start and which pages hold attention.",
    icon: FileText,
    widgets: [
      { id: "pages", span: 2 },
      { id: "landingPages", span: 2 },
      { id: "pageEngagement", span: 2 },
      { id: "notFoundPages", span: 2 },
    ],
  },
  {
    id: "results",
    question: "Which campaigns bring leads?",
    answer: "Campaign visits, sign-ups and form sends, and the key events behind them.",
    icon: Megaphone,
    widgets: [
      { id: "campaigns", span: 2 },
      { id: "leadEvents", span: 2 },
      { id: "keyEvents", span: 2 },
      { id: "keyEventsOverTime", span: 2 },
    ],
  },
  {
    id: "audience",
    question: "Who are my visitors?",
    answer: "Countries on a map, devices, and new against returning people.",
    icon: Globe,
    widgets: [
      { id: "countries", span: 4, view: "map" },
      { id: "devices", span: 2 },
      { id: "newVsReturning", span: 2 },
    ],
  },
  {
    id: "actions",
    question: "What do people do on my site?",
    answer: "Every event GA4 counted and the pages people read to the bottom.",
    icon: MousePointerClick,
    widgets: [
      { id: "events", span: 2 },
      { id: "scrollPages", span: 2 },
    ],
  },
  {
    id: "timing",
    question: "When do people visit?",
    answer: "The busiest days of the week and hours of the day.",
    icon: Clock,
    widgets: [
      { id: "weekdays", span: 2 },
      { id: "hours", span: 2 },
    ],
  },
  {
    id: "ads",
    question: "Is my Google Ads spend paying off?",
    answer: "Cost and return per campaign, and search terms that cost money for nothing.",
    icon: BadgeDollarSign,
    widgets: [
      { id: "adsCampaigns", span: 4 },
      { id: "adsWastedQueries", span: 2 },
      { id: "adsNetworks", span: 2 },
    ],
  },
];

export function questionSpecs(question: GaQuestion, skip: Set<string> = new Set()): GaWidgetSpec[] {
  return question.widgets.flatMap(({ id, span, view }) => {
    const item = GA_CATALOG_BY_ID[id];
    if (!item || skip.has(id)) return [];
    const spec = { ...specFromCatalog(item), span };
    return [view && item.views.includes(view) ? { ...spec, view } : spec];
  });
}

export function questionWidgetNames(question: GaQuestion): string[] {
  return question.widgets.flatMap(({ id }) => (GA_CATALOG_BY_ID[id] ? [GA_CATALOG_BY_ID[id].name] : []));
}
