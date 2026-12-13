import { Check } from "lucide-react";
import type { UseCaseId } from "@/shared/types";
import { USE_CASES, toggleUseCase } from "@/features/useCases/lib/useCases";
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
  const toggle = (id: UseCaseId) => onChange(toggleUseCase(value, id));

  return (
    <div className={classes.grid} role="group" aria-label="Use cases">
      {USE_CASES.map(({ id, label, description, icon: Icon, tone }) => {
        const selected = value.includes(id);
        return (
          <button
            key={id}
            type="button"
            className={classes.tile}
            data-hue={tone}
            data-selected={selected || undefined}
            aria-pressed={selected}
            disabled={disabled}
            onClick={() => toggle(id)}
          >
            <Icon size={18} strokeWidth={1.75} className={classes.tileIcon} aria-hidden />
            <span className={classes.tileText}>
              <span className={classes.tileTitle}>{label}</span>
              <span className={classes.tileBody}>{description}</span>
            </span>
            <Check size={16} strokeWidth={2.25} className={classes.tileCheck} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
