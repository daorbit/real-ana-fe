import { FileText, Flag, Globe, MonitorSmartphone, Share2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { MiniList } from "@/features/analytics/components/widgets/MiniList";
import { WidgetSkeleton } from "@/shared/ui/WidgetSkeleton";
import type { Bucket, GoogleAnalyticsOverview } from "@/shared/types";
import type { RankTone } from "@/shared/ui/rank/tones";
import { GaWidgetCard } from "@/features/googleAnalytics/widgets/GaWidgetCard";
import { GaWidgetNotice } from "@/features/googleAnalytics/widgets/GaWidgetNotice";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";

export type GaListKind = "pages" | "channels" | "countries" | "devices" | "keyEvents";

type ListConfig = {
  title: string;
  icon: LucideIcon;
  tone: RankTone;
  chart?: "list" | "donut";
  empty: string;
  items: (data: GoogleAnalyticsOverview) => Bucket[];
  format?: (key: string) => string;
};

const capitalize = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

const CONFIG: Record<GaListKind, ListConfig> = {
  pages: {
    title: "GA4 top pages",
    icon: FileText,
    tone: "teal",
    empty: "No page views in this period.",
    items: (data) => data.pages.map((p) => ({ key: p.key, count: p.views })),
  },
  channels: {
    title: "GA4 channels",
    icon: Share2,
    tone: "violet",
    empty: "No sessions in this period.",
    items: (data) => data.channels,
  },
  countries: {
    title: "GA4 countries",
    icon: Globe,
    tone: "blue",
    empty: "No users in this period.",
    items: (data) => data.countries,
  },
  devices: {
    title: "GA4 devices",
    icon: MonitorSmartphone,
    tone: "cyan",
    chart: "donut",
    empty: "No users in this period.",
    items: (data) => data.devices,
    format: capitalize,
  },
  keyEvents: {
    title: "GA4 key events",
    icon: Flag,
    tone: "orange",
    empty: "No key events yet. Mark events as key events in Google Analytics.",
    items: (data) => data.keyEvents,
  },
};

export function GaListWidget({ kind, source }: { kind: GaListKind; source: GaSource }) {
  const { data, loading, failure, retry } = useGaOverviewData(source);
  const config = CONFIG[kind];

  if (source.kind === "ready" && data && !failure) {
    return (
      <MiniList
        title={config.title}
        icon={config.icon}
        tone={config.tone}
        chart={config.chart}
        items={config.items(data)}
        format={config.format}
        empty={config.empty}
      />
    );
  }

  return (
    <GaWidgetCard icon={config.icon} title={config.title}>
      {source.kind === "loading" || loading ? (
        <WidgetSkeleton bare />
      ) : (
        <GaWidgetNotice source={source} failure={failure} onRetry={retry} />
      )}
    </GaWidgetCard>
  );
}
