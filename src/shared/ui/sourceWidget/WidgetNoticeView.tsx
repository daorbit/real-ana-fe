import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import classes from "@/shared/ui/sourceWidget/sourceWidget.module.css";

export type WidgetNotice = { icon: LucideIcon; title: string; text: string; action?: ReactNode; warn?: boolean };

export function WidgetNoticeView({ notice, compact = false }: { notice: WidgetNotice; compact?: boolean }) {
  const Icon = notice.icon;

  if (compact) {
    return (
      <div className={classes.notice} data-compact data-tone={notice.warn ? "warn" : undefined}>
        <span className={classes.noticeIcon}><Icon size={15} /></span>
        <span className={classes.compactText}>
          <span className={classes.compactTitle}>{notice.title}</span>
          <span className={classes.compactHint} title={notice.text}>{notice.text}</span>
        </span>
        {notice.action && <span className={classes.noticeAction}>{notice.action}</span>}
      </div>
    );
  }

  return (
    <div className={classes.notice} data-tone={notice.warn ? "warn" : undefined}>
      <span className={classes.noticeIcon}><Icon size={18} /></span>
      <span className={classes.noticeTitle}>{notice.title}</span>
      <span className={classes.noticeText}>{notice.text}</span>
      {notice.action && <span className={classes.noticeAction}>{notice.action}</span>}
    </div>
  );
}
