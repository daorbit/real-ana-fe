import { UnstyledButton } from "@mantine/core";
import { GA_SIZES } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/form/gaSizePicker.module.css";

const COLUMNS = [1, 2, 3];

type Props = { name: string; value: GaSpan; onChange: (span: GaSpan) => void };

export function GaSizePicker({ name, value, onChange }: Props) {
  return (
    <div className={classes.sizes} role="radiogroup" aria-label={`Size of ${name}`}>
      {GA_SIZES.map(({ label, span }) => (
        <UnstyledButton
          key={span}
          role="radio"
          aria-checked={span === value}
          className={classes.size}
          data-active={span === value || undefined}
          onClick={() => onChange(span)}
        >
          <span className={classes.glyph} aria-hidden>
            {COLUMNS.map((column) => (
              <span key={column} data-on={column <= span || undefined} />
            ))}
          </span>
          {label}
        </UnstyledButton>
      ))}
    </div>
  );
}
