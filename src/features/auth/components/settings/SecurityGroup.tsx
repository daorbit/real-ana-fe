import type { ReactNode } from "react";
import classes from "./SecurityGroup.module.css";

export function SecurityGroup({
  label,
  action,
  children,
}: {
  label?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section>
      {label && (
        <header className={classes.head}>
          <h3 className={classes.label}>{label}</h3>
          {action}
        </header>
      )}
      <div className={classes.rows}>{children}</div>
    </section>
  );
}

export function SecurityRow({
  title,
  status,
  description,
  action,
}: {
  title: ReactNode;
  status?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={classes.row}>
      <div className={classes.text}>
        <div className={classes.titleRow}>
          <span className={classes.title}>{title}</span>
          {status}
        </div>
        {description && <p className={classes.description}>{description}</p>}
      </div>
      {action && <div className={classes.action}>{action}</div>}
    </div>
  );
}
