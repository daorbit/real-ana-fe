import { onScreen, type Size, type View } from "@/features/analytics/components/home/map/mapView";
import { pillPosition, type PlacedName, type PlacedPill } from "@/features/analytics/components/home/map/mapLabels";
import { COUNTRY_BY_CODE } from "@/features/analytics/components/home/map/worldCountries";
import classes from "@/features/analytics/components/home/map/worldCanvas.module.css";

type Props = {
  pills: PlacedPill[];
  names: PlacedName[];
  view: View;
  size: Size;
  moving: boolean;
};

export function MapMarks({ pills, names, view, size, moving }: Props) {
  return (
    <>
      <g className={classes.wires} aria-hidden>
        {pills.map(({ code, offset, shown }) => {
          const anchor = onScreen(COUNTRY_BY_CODE.get(code)!.anchor, view);
          const [x, y] = pillPosition(anchor, offset, size);
          return (
            <g key={code}>
              {shown && <line x1={anchor[0]} y1={anchor[1]} x2={x} y2={y} />}
              <circle cx={anchor[0]} cy={anchor[1]} r={5} />
            </g>
          );
        })}
      </g>
      <g className={classes.names} data-hidden={moving || undefined} aria-hidden>
        {names.map(({ name, at, active }) => (
          <text key={name} x={at[0]} y={at[1]} data-on={active || undefined}>
            {name}
          </text>
        ))}
      </g>
    </>
  );
}
