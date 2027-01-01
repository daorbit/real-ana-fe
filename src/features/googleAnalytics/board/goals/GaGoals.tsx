import { useState } from "react";
import { Button, UnstyledButton } from "@mantine/core";
import { Check } from "lucide-react";
import { GA_CATALOG_BY_ID } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { defaultBoard, widgetsFromIds } from "@/features/googleAnalytics/board/gaDefaultBoard";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import { GaWidgetThumb } from "@/features/googleAnalytics/board/thumbs/GaWidgetThumb";
import { GA_GOALS, goalWidgetIds } from "@/features/googleAnalytics/board/goals/goalList";
import classes from "@/features/googleAnalytics/board/goals/gaGoals.module.css";

export function GaGoals({ onReady }: { onReady: (widgets: GaBoardWidget[]) => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) =>
    setPicked((current) => (current.includes(id) ? current.filter((goal) => goal !== id) : [...current, id]));

  return (
    <section className={classes.goals} aria-labelledby="ga-goals-title">
      <header className={classes.head}>
        <h2 id="ga-goals-title" className={classes.title}>
          What do you want to track?
        </h2>
        <p className={classes.text}>Pick one or more. We'll set up your board, and you can change it any time.</p>
      </header>
      <div className={classes.tiles}>
        {GA_GOALS.map((goal) => {
          const active = picked.includes(goal.id);
          return (
            <UnstyledButton
              key={goal.id}
              role="checkbox"
              aria-checked={active}
              className={classes.tile}
              data-active={active || undefined}
              onClick={() => toggle(goal.id)}
            >
              <span className={classes.thumb}>
                <GaWidgetThumb item={GA_CATALOG_BY_ID[goal.widgets[0]]} />
              </span>
              <span className={classes.label}>
                {goal.label}
                {active && <Check size={17} aria-hidden />}
              </span>
              <span className={classes.hint}>{goal.hint}</span>
            </UnstyledButton>
          );
        })}
      </div>
      <div className={classes.actions}>
        <Button disabled={picked.length === 0} onClick={() => onReady(widgetsFromIds(goalWidgetIds(picked)))}>
          Set up my board
        </Button>
        <Button variant="subtle" onClick={() => onReady(defaultBoard())}>
          Skip, use the starter board
        </Button>
      </div>
    </section>
  );
}
