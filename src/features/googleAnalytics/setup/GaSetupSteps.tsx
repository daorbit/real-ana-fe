import { Check, LayoutGrid, ListChecks, UserPlus, type LucideIcon } from "lucide-react";
import { InsetList, InsetRow } from "@/shared/ui/InsetList";
import classes from "@/features/googleAnalytics/setup/gaSetup.module.css";

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: UserPlus, title: "Add Quantalog's email", text: "Give it Viewer access in GA4 Property access management." },
  { icon: ListChecks, title: "Paste your property ID", text: "Quantalog checks access and that it tracks your website." },
  { icon: LayoutGrid, title: "Build your board", text: "A starter board is ready. Drag, resize and add widgets." },
];

function stepState(index: number, current: number): "done" | "now" | "later" {
  if (index < current) return "done";
  return index === current ? "now" : "later";
}

export function GaSetupSteps({ current }: { current: number }) {
  return (
    <InsetList header="Three steps, about a minute">
      {STEPS.map((step, i) => {
        const state = stepState(i, current);
        return (
          <InsetRow
            key={step.title}
            tone={state === "now" ? "accent" : undefined}
            leading={
              <span className={classes.stepIcon} data-state={state}>
                <step.icon size={16} />
              </span>
            }
            title={step.title}
            subtitle={step.text}
            trailing={
              state === "done" ? (
                <Check size={16} className={classes.stepDone} aria-label="Done" />
              ) : state === "now" ? (
                <span className={classes.stepNow}>Next</span>
              ) : (
                <span className={classes.stepLater}>Step {i + 1}</span>
              )
            }
          />
        );
      })}
    </InsetList>
  );
}
