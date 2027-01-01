import { UnstyledButton } from "@mantine/core";
import { percentDelta } from "@/shared/lib/format";
import { changeText } from "@/features/googleAnalytics/board/gaReportCatalog";
import classes from "@/features/googleAnalytics/hero/gaHero.module.css";

type Props = {
  label: string;
  value: string;
  current: number;
  previous?: number | null;
  active: boolean;
  onSelect?: () => void;
};

export function GaHeroTile({ label, value, current, previous, active, onSelect }: Props) {
  const delta = percentDelta(current, previous);
  const content = (
    <>
      <span className={classes.label}>{label}</span>
      <span className={classes.row}>
        <span className={classes.value}>{value}</span>
        {delta !== null && (
          <span className={classes.delta} data-tone={delta >= 0 ? "up" : "down"}>
            {changeText(delta)}
          </span>
        )}
      </span>
    </>
  );

  if (!onSelect) return <div className={classes.tile}>{content}</div>;
  return (
    <UnstyledButton className={classes.tile} aria-pressed={active} data-active={active || undefined} onClick={onSelect}>
      {content}
    </UnstyledButton>
  );
}
