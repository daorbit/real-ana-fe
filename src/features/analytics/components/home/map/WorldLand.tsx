import { memo } from "react";
import { WORLD_WIDTH } from "@/features/analytics/components/home/map/mapView";
import { WORLD_COUNTRIES } from "@/features/analytics/components/home/map/worldCountries";
import { FLAG_PALETTES } from "@/shared/ui/worldMap/flagPalette";
import { HomeFlagGradients, homeFlagId } from "@/features/analytics/components/home/map/HomeFlagGradients";
import classes from "@/features/analytics/components/home/map/worldCanvas.module.css";

const LAND_ID = "home-land";

function fillFor(code: string): string | undefined {
  return FLAG_PALETTES[code] ? `url(#${homeFlagId(code)})` : undefined;
}

export const WorldLand = memo(function WorldLand({ active }: { active: string }) {
  const codes = active ? active.split(",") : [];
  const lit = new Set(codes);

  return (
    <>
      <HomeFlagGradients codes={codes} />
      <use href={`#${LAND_ID}`} x={-WORLD_WIDTH} aria-hidden />
      <use href={`#${LAND_ID}`} x={WORLD_WIDTH} aria-hidden />
      <g id={LAND_ID}>
        {WORLD_COUNTRIES.map((country) => {
          const on = lit.has(country.code);
          return (
            <path
              key={country.name}
              d={country.path}
              data-code={country.code || undefined}
              data-on={on || undefined}
              fill={on ? fillFor(country.code) : undefined}
              className={classes.country}
            >
              <title>{country.name}</title>
            </path>
          );
        })}
      </g>
    </>
  );
});
