import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GoogleMark } from "@/shared/ui/GoogleMark";
import type { SearchConsoleTabId } from "@/features/searchConsole/searchConsoleTabs";
import { SourceWidgetFrame } from "@/shared/ui/sourceWidget/SourceWidgetFrame";
import classes from "@/shared/ui/sourceWidget/sourceWidget.module.css";

export function SearchWidgetCard({
  icon,
  title,
  subtitle,
  tab = "overview",
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  tab?: SearchConsoleTabId;
  children: ReactNode;
}) {
  const to = tab === "overview" ? "/app/search-visibility" : `/app/search-visibility?tab=${tab}`;

  return (
    <SourceWidgetFrame
      icon={icon}
      title={title}
      subtitle={subtitle}
      link={
        <Link to={to} className={classes.source} aria-label={`Open ${title} in Search visibility`}>
          <GoogleMark size={11} />
          Google
          <ArrowUpRight size={11} />
        </Link>
      }
    >
      {children}
    </SourceWidgetFrame>
  );
}
