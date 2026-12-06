import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { GoogleMark } from "@/shared/ui/GoogleMark";
import { SourceWidgetFrame } from "@/shared/ui/sourceWidget/SourceWidgetFrame";
import { gaReportUrl } from "@/features/googleAnalytics/gaApp";
import classes from "@/shared/ui/sourceWidget/sourceWidget.module.css";

export function GaWidgetCard({
  icon,
  title,
  subtitle,
  propertyId,
  children,
}: {
  icon: LucideIcon;
  title: string;
  subtitle?: string;
  propertyId?: string;
  children: ReactNode;
}) {
  return (
    <SourceWidgetFrame
      icon={icon}
      title={title}
      subtitle={subtitle}
      link={
        propertyId ? (
          <a
            href={gaReportUrl(propertyId)}
            target="_blank"
            rel="noopener noreferrer"
            className={classes.source}
            aria-label={`Open ${title} in Google Analytics`}
          >
            <GoogleMark size={11} />
            GA4
            <ArrowUpRight size={11} />
          </a>
        ) : undefined
      }
    >
      {children}
    </SourceWidgetFrame>
  );
}
