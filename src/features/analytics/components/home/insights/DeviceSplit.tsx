import { Monitor, Smartphone, Tablet } from "lucide-react";
import { ShareLines, type ShareLine } from "@/features/analytics/components/home/insights/ShareLines";
import { ShareSegment } from "@/features/analytics/components/home/insights/ShareSegment";
import { num } from "@/shared/lib";
import type { HomeWeek } from "@/shared/types";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

const DEVICES = [
  { id: "mobile", name: "Mobile", icon: Smartphone },
  { id: "desktop", name: "Desktop", icon: Monitor },
  { id: "tablet", name: "Tablet", icon: Tablet },
];

export function DeviceSplit({ week }: { week: HomeWeek }) {
  const { visitors } = week.totals;
  const devices: ShareLine[] = DEVICES.map((device) => ({
    ...device,
    count: week.devices.find((row) => row.key === device.id)?.count ?? 0,
  }));
  const total = devices.reduce((sum, device) => sum + device.count, 0);
  const loyalty: ShareLine[] = [
    { id: "new", name: "New", count: week.visitorSplit.new },
    { id: "returning", name: "Returning", count: week.visitorSplit.returning },
  ];

  return (
    <section>
      <h2>Devices</h2>
      <p>
        {num(visitors)} {visitors === 1 ? "visitor" : "visitors"} in the last 7 days
      </p>
      {total > 0 && (
        <div className={classes.split} aria-hidden>
          {devices
            .filter((device) => device.count > 0)
            .map((device) => (
              <ShareSegment key={device.id} line={device} total={total} />
            ))}
        </div>
      )}
      <ShareLines lines={devices} />
      <h3>New or returning</h3>
      <ShareLines lines={loyalty} />
    </section>
  );
}
