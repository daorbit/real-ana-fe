import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import classes from "@/shared/ui/sourceWidget/sourceWidget.module.css";

export type WidgetNotice = { icon: LucideIcon; title: string; text: string; action?: ReactNode; warn?: boolean };

export function WidgetNoticeView({ notice, compact = false }: { notice: WidgetNotice; compact?: boolean }) {
  const Icon = notice.icon;
  return (
    <div
      className={classes.notice}
      data-compact={compact || undefined}
      data-tone={notice.warn ? "warn" : undefined}
    >
      <span className={`empty-state__icon ${classes.noticeIcon}`} data-size="sm" aria-hidden>
        <Icon size={compact ? 16 : 20} strokeWidth={1.5} />
      </span>
      <span className={classes.noticeTitle}>{notice.title}</span>
      <span className={classes.noticeText} title={compact ? notice.text : undefined}>{notice.text}</span>
      {notice.action && <span className={classes.noticeAction}>{notice.action}</span>}
    </div>
  );
}
