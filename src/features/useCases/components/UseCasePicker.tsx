import { Check } from "lucide-react";
import type { UseCaseId } from "@/shared/types";
import { USE_CASES, sortUseCases } from "@/features/useCases/lib/useCases";
import classes from "./UseCases.module.css";

export function UseCasePicker({
  value,
  onChange,
  disabled = false,
}: {
  value: UseCaseId[];
  onChange: (next: UseCaseId[]) => void;
  disabled?: boolean;
}) {
  const toggle = (id: UseCaseId) =>
    onChange(sortUseCases(value.includes(id) ? value.filter((v) => v !== id) : [...value, id]));

  return (
    <div className={classes.grid} role="group" aria-label="Use cases">
      {USE_CASES.map(({ id, label, description, icon: Icon }) => {
        const selected = value.includes(id);
        return (
          <button
            key={id}
            type="button"
            className={classes.tile}
            data-selected={selected || undefined}
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => toggle(id)}
          >
            <span className={classes.tileHead}>
              <Icon size={20} strokeWidth={1.75} className={classes.tileIcon} aria-hidden />
              {selected && <Check size={16} strokeWidth={2.5} className={classes.tileCheck} aria-hidden />}
            </span>
            <span className={classes.tileTitle}>{label}</span>
            <span className={classes.tileBody}>{description}</span>
          </button>
        );
      })}
    </div>
  );
}
