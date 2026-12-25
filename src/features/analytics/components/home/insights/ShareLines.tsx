import type { LucideIcon } from "lucide-react";
import { num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/insights/insights.module.css";

export type ShareLine = { id: string; name: string; count: number; icon?: LucideIcon };

export function ShareLines({ lines }: { lines: ShareLine[] }) {
  const total = lines.reduce((sum, line) => sum + line.count, 0);

  return (
    <ul className={classes.lines}>
      {lines.map(({ id, name, count, icon: Icon }) => (
        <li key={id} data-share={id}>
          {Icon && <Icon size={17} aria-hidden />}
          {name}
          <b>{num(count)}</b>
          <small>{total ? Math.round((count / total) * 100) : 0}%</small>
        </li>
      ))}
    </ul>
  );
}
