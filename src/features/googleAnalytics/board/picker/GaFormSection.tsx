import type { ReactNode } from "react";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export function GaFormSection({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className={classes.section} aria-label={title}>
      <header className={classes.sectionHead}>
        <h3 className={classes.sectionTitle}>{title}</h3>
        {hint && <p className={classes.sectionHint}>{hint}</p>}
      </header>
      {children}
    </section>
  );
}
