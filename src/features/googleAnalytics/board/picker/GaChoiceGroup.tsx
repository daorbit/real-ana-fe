import { UnstyledButton } from "@mantine/core";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export type GaChoice<T extends string | number> = { value: T; label: string; title?: string };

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
      <div className={classes.segment} role="radiogroup" aria-label={label}>
        {options.map((option) => (
          <UnstyledButton
            key={option.value}
            role="radio"
            aria-checked={option.value === value}
            aria-label={option.title}
            title={option.title}
            className={classes.segmentOption}
            data-active={option.value === value || undefined}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </UnstyledButton>
        ))}
      </div>
    </div>
  );
}
