import type { ReactNode } from "react";
import { FlagImage } from "@/features/analytics/components/home/FlagImage";
import { MapPoint } from "@/features/analytics/components/home/map/MapPoint";
import { PANEL_BOX, onScreen, type Size, type View } from "@/features/analytics/components/home/map/mapView";
import { pillPosition, type PlacedPill } from "@/features/analytics/components/home/map/mapLabels";
import { COUNTRY_BY_CODE } from "@/features/analytics/components/home/map/worldCountries";
import { num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/map/worldCanvas.module.css";

const NOTE_ROOM = 258;

type Props = {
  pills: PlacedPill[];
  view: View;
  size: Size;
  pulses: string[];
  live: boolean;
  note: { code: string; body: ReactNode } | null;
  onFocus: (code: string) => void;
};

export function CountryPills({ pills, view, size, pulses, live, note, onFocus }: Props) {
  const noteCountry = note ? COUNTRY_BY_CODE.get(note.code) : undefined;
  const noteAt = noteCountry ? onScreen(noteCountry.anchor, view) : null;

  return (
    <>
      {pulses.map((code) => {
        const country = COUNTRY_BY_CODE.get(code);
        if (!country) return null;
        return (
          <MapPoint key={code} at={onScreen(country.anchor, view)}>
            <span className={classes.pulse} data-live={live || undefined} aria-hidden />
          </MapPoint>
        );
      })}
      {pills
        .filter((pill) => pill.shown)
        .map(({ code, count, offset }) => {
          const country = COUNTRY_BY_CODE.get(code)!;
          return (
            <MapPoint key={code} at={pillPosition(onScreen(country.anchor, view), offset, size)}>
              <button
                type="button"
                className={classes.pill}
                aria-label={`${country.name}, ${num(count)}. Zoom in`}
                onClick={() => onFocus(code)}
              >
                <FlagImage code={code} />
                {num(count)}
              </button>
            </MapPoint>
          );
        })}
      {note && noteAt && (
        <MapPoint at={noteAt}>
          <div
            className={classes.note}
            data-side={noteAt[0] + NOTE_ROOM < size.width || noteAt[0] < PANEL_BOX[2] + NOTE_ROOM ? "right" : "left"}
          >
            {note.body}
          </div>
        </MapPoint>
      )}
    </>
  );
}
