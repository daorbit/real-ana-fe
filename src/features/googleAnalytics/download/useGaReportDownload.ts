import { useState } from "react";
import { notify } from "@/shared/lib/notify";
import { saveBlob } from "@/shared/lib/saveBlob";
import { catalogItemOf, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { reportKeyOf } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import type { GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";

const BASE = import.meta.env.VITE_API_BASE ?? "";

function exportedWidgets(specs: GaWidgetSpec[]): { key: string; name: string }[] {
  return specs.flatMap((spec) => {
    const item = catalogItemOf(spec);
    const key = item?.kind === "report" ? reportKeyOf(item) : "";
    return key ? [{ key, name: spec.name }] : [];
  });
}

export function useGaReportDownload(source: GaReadySource | null, specs: GaWidgetSpec[]) {
  const [busy, setBusy] = useState(false);

  const download = async () => {
    if (!source || busy) return;
    setBusy(true);
    try {
      const qs = new URLSearchParams({ days: String(source.days), label: source.period });
      if (source.start) qs.set("start", source.start);
      if (source.end) qs.set("end", source.end);
      if (source.filter) qs.set("filter", source.filter);
      qs.set("widgets", JSON.stringify(exportedWidgets(specs)));
      const res = await fetch(`${BASE}/api/workspaces/${source.workspaceId}/google-analytics/export?${qs.toString()}`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error(String(res.status));
      const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1];
      saveBlob(await res.blob(), named ?? "ga4-report.xlsx");
      notify.success("Report downloaded");
    } catch {
      notify.error("The report couldn't be downloaded. Try again in a moment.");
    } finally {
      setBusy(false);
    }
  };

  return { busy, download };
}
