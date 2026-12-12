import { useMemo, useState } from "react";
import { MAP_HEIGHT, MAP_WIDTH, useWorldPaths } from "@/shared/ui/worldMap/useWorldPaths";
import { atlasCountryName } from "@/features/googleAnalytics/lib/gaCountryNames";
import classes from "@/features/googleAnalytics/board/panels/gaCountryMap.module.css";

const SHADES = [30, 45, 60, 75, 90];

export type GaCountryValue = { label: string; value: number };

export default function GaCountryMap({
  rows,
  metricLabel,
  format,
}: {
  rows: GaCountryValue[];
  metricLabel: string;
  format: (value: number) => string;
}) {
  const shapes = useWorldPaths();
  const [hover, setHover] = useState<{ name: string; value: number } | null>(null);

  const byName = useMemo(() => {
    const map = new Map<string, number>();
    for (const row of rows) map.set(atlasCountryName(row.label), row.value);
    return map;
  }, [rows]);

  const max = Math.max(1, ...byName.values());
  const fillFor = (value: number) => {
    const t = Math.log(value + 1) / Math.log(max + 1);
    const shade = SHADES[Math.min(SHADES.length - 1, Math.floor(t * SHADES.length))];
    return `color-mix(in srgb, var(--accent) ${shade}%, var(--border))`;
  };

  return (
    <div className={classes.frame}>
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} className={classes.map} role="img" aria-label={`${metricLabel} by country`}>
        {shapes.map((shape) => {
          const value = byName.get(shape.name) ?? 0;
          return (
            <path
              key={shape.name}
              d={shape.d}
              fill={value ? fillFor(value) : "var(--border)"}
              className={classes.country}
              data-active={value ? true : undefined}
              onMouseEnter={() => setHover({ name: shape.name, value })}
              onMouseLeave={() => setHover(null)}
            />
          );
        })}
      </svg>
      {hover && (
        <div className={classes.hover}>
          <span className={classes.hoverName}>{hover.name}</span>
          <span className={classes.hoverValue}>
            {format(hover.value)} {metricLabel.toLowerCase()}
          </span>
        </div>
      )}
    </div>
  );
}
