import { Button, Checkbox, Progress } from "@mantine/core";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useSites } from "@/features/workspace";
import { useWorkspace } from "@/features/workspace/context";
import { useWorkspaceApps } from "@/features/workspace/useWorkspaceApps";
import { useWorkspaceSetup } from "@/features/useCases/hooks/useWorkspaceSetup";
import { checklistFor, isItemDone } from "@/features/useCases/lib/checklist";
import { useCaseLabels } from "@/features/useCases/lib/useCases";
import classes from "./UseCases.module.css";

export default function SetupChecklist() {
  const { active } = useWorkspace();
  const { sites } = useSites(active?._id);
  const apps = useWorkspaceApps();
  const setup = useWorkspaceSetup();

  if (!setup.useCases.length || setup.dismissed) return null;

  const ctx = { installed: sites.some((s) => Boolean(s.firstEventAt)), apps };
  const items = checklistFor(setup.useCases).map((item) => ({ item, done: isItemDone(item, setup.done, ctx) }));
  const doneCount = items.filter((i) => i.done).length;
  if (doneCount === items.length) return null;

  return (
    <section className={classes.card} aria-label="Getting started">
      <div className={classes.cardHead}>
        <div>
          <h2 className={classes.cardTitle}>Get started</h2>
          <div className={classes.cardSub}>
            {doneCount} of {items.length} done, set up to {useCaseLabels(setup.useCases)}.
          </div>
        </div>
        {setup.canEdit && (
          <Button variant="subtle" color="gray" size="xs" onClick={() => void setup.setDismissed(true)}>
            Hide
          </Button>
        )}
      </div>
      <Progress value={(doneCount / items.length) * 100} size={4} mx={20} mb={6} color="var(--accent)" />
      <ul className={classes.steps}>
        {items.map(({ item, done }) => (
          <li key={item.id} className={classes.step} data-done={done || undefined}>
            <Checkbox
              checked={done}
              disabled={Boolean(item.auto) || !setup.canEdit}
              onChange={(e) => void setup.setStep(item.id, e.currentTarget.checked)}
              aria-label={`Mark "${item.title}" as done`}
            />
            <div className={classes.stepText}>
              <span className={classes.stepTitle}>{item.title}</span>
              <span className={classes.stepBody}>{item.body}</span>
            </div>
            {!done && (
              <Button component={Link} to={item.href} variant="default" size="xs" rightSection={<ArrowRight size={13} />}>
                {item.action}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
