import { useState } from "react";
import { HomeBreakdown } from "@/features/analytics/components/home/breakdown/HomeBreakdown";
import { LatestVisitors } from "@/features/analytics/components/home/breakdown/LatestVisitors";
import { BusyHours } from "@/features/analytics/components/home/insights/BusyHours";
import { DeviceSplit } from "@/features/analytics/components/home/insights/DeviceSplit";
import { PreviewWidget } from "@/features/analytics/components/home/preview/PreviewWidget";
import { RankingsPreview } from "@/features/analytics/components/home/preview/RankingsPreview";
import { sampleHome } from "@/features/analytics/components/home/preview/sampleHome";
import { TrendBody } from "@/features/analytics/components/home/trend/TrendBody";
import board from "@/features/analytics/components/home/homeBoard.module.css";
import insights from "@/features/analytics/components/home/insights/insights.module.css";
import trend from "@/features/analytics/components/home/trend/weekTrend.module.css";

const NO_ONE = new Set<string>();
const ignore = () => undefined;

export function HomePreview() {
  const [{ day, week, search }] = useState(sampleHome);

  return (
    <>
      <div className={`${board.card} ${trend.card}`}>
        <PreviewWidget title="This week" message="Connect any source to see your numbers">
          <TrendBody week={week} search={search} />
        </PreviewWidget>
      </div>
      <div className={`${board.card} ${board.duo}`}>
        <PreviewWidget title="Pages and sources" message="Needs Google Analytics" source="google-analytics">
          <HomeBreakdown day={day} search={search} />
        </PreviewWidget>
        <PreviewWidget title="Latest visitors" message="Needs the Quantalog script" source="script">
          <LatestVisitors visits={day.latest} online={NO_ONE} onChoose={ignore} />
        </PreviewWidget>
      </div>
      <div className={`${board.card} ${insights.panels}`} data-panels={3}>
        <PreviewWidget title="When people visit" message="Needs the Quantalog script" source="script">
          <BusyHours week={week} />
        </PreviewWidget>
        <PreviewWidget title="Devices" message="Needs the Quantalog script" source="script">
          <DeviceSplit week={week} />
        </PreviewWidget>
        <RankingsPreview />
      </div>
    </>
  );
}
