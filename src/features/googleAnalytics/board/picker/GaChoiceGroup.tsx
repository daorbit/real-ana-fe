import { UnstyledButton } from "@mantine/core";
import type { LucideIcon } from "lucide-react";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export type GaChoice<T extends string | number> = { value: T; label: string; icon?: LucideIcon };

export function GaChoiceGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: GaChoice<T>[];
  value: T | null;
  onChange: (value: T) => void;
}) {
  return (
    <div className={classes.field}>
      <span className={classes.fieldLabel}>{label}</span>
      <div className={classes.choices} role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <UnstyledButton
            key={option.value}
            role="radio"
            aria-checked={option.value === value}
            className={option.icon ? classes.choiceTile : classes.choice}
            data-active={option.value === value || undefined}
            onClick={() => onChange(option.value)}
          >
            {option.icon && <option.icon size={18} />}
            <span>{option.label}</span>
          </UnstyledButton>
        ))}
      </div>
    </div>
  );
}
