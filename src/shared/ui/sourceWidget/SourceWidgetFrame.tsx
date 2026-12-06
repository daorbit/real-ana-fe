import type { ReactNode } from "react";
import { Card, Text } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import { useDocked } from "@/shared/ui/widgetChrome/docked";
import classes from "@/shared/ui/sourceWidget/sourceWidget.module.css";

export function SourceWidgetFrame({
  icon: Icon,
  title,
  subtitle,
  link,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  link?: ReactNode;
  children: ReactNode;
}) {
  const docked = useDocked();
  return (
    <Card withBorder radius="lg" padding="lg" className={classes.card}>
      {(!docked || link) && (
        <div className={classes.head} data-docked={docked || undefined}>
          {!docked && (
            <div className={classes.title}>
              <Icon size={15} className="sect-ic" />
              <div>
                <Text fw={600} c="dimmed" size="sm" truncate>{title}</Text>
                {subtitle && <div className={classes.sub}>{subtitle}</div>}
              </div>
            </div>
          )}
          {link}
        </div>
      )}
      <div className={classes.body}>{children}</div>
    </Card>
  );
}
