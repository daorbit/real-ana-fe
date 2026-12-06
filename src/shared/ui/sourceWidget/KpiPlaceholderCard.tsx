import type { ReactNode } from "react";
import { Card } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import { WidgetSkeleton } from "@/shared/ui/WidgetSkeleton";
import { useDocked } from "@/shared/ui/widgetChrome/docked";
import classes from "@/shared/ui/sourceWidget/sourceWidget.module.css";

export function KpiPlaceholderCard({
  icon: Icon,
  label,
  busy,
  children,
}: {
  icon: LucideIcon;
  label: string;
  busy: boolean;
  children: ReactNode;
}) {
  const docked = useDocked();
  return (
    <Card withBorder radius="lg" padding="lg" className={classes.card}>
      {!docked && (
        <div className={classes.kpiHead}>
          <Icon size={15} className="sect-ic" />
          {label}
        </div>
      )}
      {busy ? <WidgetSkeleton bare /> : children}
    </Card>
  );
}
