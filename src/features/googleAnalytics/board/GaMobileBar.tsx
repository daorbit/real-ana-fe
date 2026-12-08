import { GaDateRangePicker } from "@/features/googleAnalytics/range/GaDateRangePicker";
import type { GaDateRange } from "@/features/googleAnalytics/range/gaDateRange";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

export function GaMobileBar({
  propertyName,
  propertyId,
  dates,
  onDates,
}: {
  propertyName: string;
  propertyId: string;
  dates: GaDateRange;
  onDates: (range: GaDateRange) => void;
}) {
  return (
    <div className={classes.mobileBar}>
      <div className={classes.mobileProperty}>
        <img src="/brands/google-analytics.svg" alt="" width={24} height={24} className={classes.mobileLogo} />
        <div className={classes.stackText}>
          <span className={classes.tabTitle}>{propertyName}</span>
          <span className={classes.tabSub}>{propertyName === propertyId ? "GA4 property" : `GA4 property ${propertyId}`}</span>
        </div>
      </div>
      <div className={classes.mobileRange}>
        <GaDateRangePicker value={dates} onChange={onDates} />
      </div>
    </div>
  );
}
