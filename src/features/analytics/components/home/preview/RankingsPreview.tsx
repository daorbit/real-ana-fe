import { useState } from "react";
import { RankingBands } from "@/features/analytics/components/home/insights/RankingBands";
import { PreviewWidget } from "@/features/analytics/components/home/preview/PreviewWidget";
import { demoSearchInsights } from "@/features/demo/demoSearchConsole";

export function RankingsPreview() {
  const [{ positionBands }] = useState(() => demoSearchInsights());

  return (
    <PreviewWidget title="Google rankings" message="Needs Search Console" source="search-console">
      <section>
        <RankingBands bands={positionBands} />
      </section>
    </PreviewWidget>
  );
}
