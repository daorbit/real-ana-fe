import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { useDocked } from "@/shared/ui/widgetChrome/docked";
import type { RankTone } from "./tones";
import classes from "./Rank.module.css";

export function RankCard({
  title,
  tone = "teal",
  subtitle,
  actions,
  fill = true,
  children,
}: {
  title: ReactNode;
  tone?: RankTone;
  subtitle?: ReactNode;
  actions?: ReactNode;
  fill?: boolean;
  children: ReactNode;
}) {
  const docked = useDocked();
  return (
    <section className={classes.card} data-tone={tone} data-fill={fill || undefined}>
      {(!docked || actions) && (
        <header className={classes.head} data-docked={docked || undefined}>
          {!docked && (
            <div className={classes.headText}>
              <h3 className={classes.title}>{title}</h3>
              {subtitle && <p className={classes.subtitle}>{subtitle}</p>}
            </div>
          )}
          {actions && <div className={classes.actions}>{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function RankEmpty({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <div className={classes.empty}>
      <span className={classes.emptyIcon}>
        <Icon size={16} />
      </span>
      <span className={classes.emptyText}>{children}</span>
    </div>
  );
}
