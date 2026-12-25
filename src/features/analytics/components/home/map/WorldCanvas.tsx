import { useMemo, type MouseEvent, type ReactNode } from "react";
import { useElementSize } from "@mantine/hooks";
import { CountryPills } from "@/features/analytics/components/home/map/CountryPills";
import { MapMarks } from "@/features/analytics/components/home/map/MapMarks";
import { MapZoom } from "@/features/analytics/components/home/map/MapZoom";
import { WorldLand } from "@/features/analytics/components/home/map/WorldLand";
import { placeNames, placePills } from "@/features/analytics/components/home/map/mapLabels";
import { useMapView } from "@/features/analytics/components/home/map/useMapView";
import { useSettled } from "@/features/analytics/components/home/map/useSettled";
import classes from "@/features/analytics/components/home/map/worldCanvas.module.css";

const ZOOM_STEP = 1.7;

type Props = {
  counts: Map<string, number>;
  live: boolean;
  pulses: string[];
  note: { code: string; body: ReactNode } | null;
  wide: boolean;
  focus: string | null;
  focusKey: number;
  onFocus: (code: string | null) => void;
};

export function WorldCanvas({ counts, live, pulses, note, wide, focus, focusKey, onFocus }: Props) {
  const { ref, width, height } = useElementSize<HTMLDivElement>();
  const size = useMemo(() => ({ width, height }), [width, height]);
  const { view, moving, dragging, zoomBy, startDrag, wasDragged } = useMapView({
    size,
    wide,
    focus,
    focusKey,
    onReset: () => onFocus(null),
  });
  const settledView = useSettled(view, moving);

  const { pills, names } = useMemo(() => {
    const placed = placePills(counts, settledView, size, wide);
    return { pills: placed.pills, names: placeNames(counts, settledView, size, placed.taken) };
  }, [counts, settledView, size, wide]);
  const active = useMemo(() => [...counts.keys()].sort().join(","), [counts]);

  const openCountry = (event: MouseEvent<SVGSVGElement>) => {
    if (wasDragged()) return;
    const code = (event.target as Element).getAttribute("data-code");
    if (code && counts.has(code)) onFocus(code);
  };

  return (
    <div ref={ref} className={classes.sea}>
      <svg
        className={classes.world}
        data-dragging={dragging || undefined}
        role="img"
        aria-label="World map coloured by where visitors came from"
        onPointerDown={startDrag}
        onClick={openCountry}
      >
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <WorldLand active={active} />
        </g>
        <MapMarks pills={pills} names={names} view={view} size={size} moving={moving} />
      </svg>
      <CountryPills
        pills={pills}
        view={view}
        size={size}
        pulses={pulses}
        live={live}
        note={note}
        onFocus={onFocus}
      />
      <MapZoom
        onZoomIn={() => zoomBy(ZOOM_STEP)}
        onZoomOut={() => zoomBy(1 / ZOOM_STEP)}
        onReset={() => onFocus(null)}
      />
    </div>
  );
}
