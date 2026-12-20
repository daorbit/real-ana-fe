import type { ReactNode } from "react";
import classes from "./SettingsRow.module.css";

export function SettingsRows({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={classes.group}>
      {title && (
        <header className={classes.head}>
          <h3 className={classes.title}>{title}</h3>
          {action}
        </header>
      )}
      <div className={classes.card}>{children}</div>
    </section>
  );
}

export function SettingsRow({
  label,
  htmlFor,
  hint,
  compact = false,
  children,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={classes.row} role="group" aria-label={label}>
      <div className={classes.text}>
        {htmlFor ? (
          <label htmlFor={htmlFor} className={classes.label}>{label}</label>
        ) : (
          <div className={classes.label}>{label}</div>
        )}
        {hint && <div className={classes.hint}>{hint}</div>}
      </div>
      <div className={classes.control} data-compact={compact || undefined}>{children}</div>
    </div>
  );
}
