import { Switch } from "@mantine/core";
import type { UseCaseId } from "@/shared/types";
import { USE_CASES, toggleUseCase } from "@/features/useCases/lib/useCases";
import classes from "./UseCases.module.css";

export function UseCaseList({
  value,
  onChange,
  disabled = false,
}: {
  value: UseCaseId[];
  onChange: (next: UseCaseId[]) => void;
  disabled?: boolean;
}) {
  return (
    <div className={classes.list} role="group" aria-label="Use cases">
      {USE_CASES.map(({ id, label, description, icon: Icon, tone }) => (
        <div
          key={id}
          className={classes.row}
          data-hue={tone}
          data-selected={value.includes(id) || undefined}
          data-disabled={disabled || undefined}
        >
          <label htmlFor={`use-case-${id}`} className={classes.rowLabel}>
            <Icon size={18} strokeWidth={1.75} className={classes.rowIcon} aria-hidden />
            <span className={classes.rowText}>
              <span className={classes.rowTitle}>{label}</span>
              <span className={classes.rowBody}>{description}</span>
            </span>
          </label>
          <Switch
            id={`use-case-${id}`}
            color={tone}
            checked={value.includes(id)}
            disabled={disabled}
            onChange={() => onChange(toggleUseCase(value, id))}
          />
        </div>
      ))}
    </div>
  );
}
