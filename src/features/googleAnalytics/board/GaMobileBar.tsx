import type { ReactNode } from "react";
import { GaDateRangePicker } from "@/features/googleAnalytics/range/GaDateRangePicker";
import type { GaDateRange } from "@/features/googleAnalytics/range/gaDateRange";
import cardClasses from "@/features/googleAnalytics/board/cards/gaCard.module.css";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

type Props = {
  propertyName: string;
  propertyId: string;
  dates: GaDateRange;
  onDates: (range: GaDateRange) => void;
  actions?: ReactNode;
};

export function GaMobileBar({ propertyName, propertyId, dates, onDates, actions }: Props) {
  return (
    <div className={classes.mobileBar}>
      <div className={classes.mobileProperty}>
        <img src="/brands/google-analytics.svg" alt="" width={24} height={24} className={classes.mobileLogo} />
        <div className={cardClasses.text}>
          <span className={cardClasses.title}>{propertyName}</span>
          <span className={cardClasses.sub}>{propertyName === propertyId ? "GA4 property" : `GA4 property ${propertyId}`}</span>
        </div>
      </div>
      <div className={classes.mobileRange}>
        <GaDateRangePicker value={dates} onChange={onDates} />
      </div>
      {actions && <div className={classes.mobileActions}>{actions}</div>}
    </div>
  );
}
