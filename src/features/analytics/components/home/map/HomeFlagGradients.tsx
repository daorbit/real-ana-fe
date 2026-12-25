import { COUNTRY_BY_CODE } from "@/features/analytics/components/home/map/worldCountries";
import { FLAG_PALETTES, type FlagDirection } from "@/shared/ui/worldMap/flagPalette";
import type { Box } from "@/features/analytics/components/home/map/mapView";

const FIRST_STOP = 0.12;
const STOP_SPAN = 0.76;

export const homeFlagId = (code: string) => `home-flag-${code}`;

function gradientEnd(direction: FlagDirection, [x0, y0, x1, y1]: Box) {
  return { x2: direction === "h" ? x0 : x1, y2: direction === "v" ? y0 : y1 };
}

export function HomeFlagGradients({ codes }: { codes: string[] }) {
  return (
    <defs>
      {codes.map((code) => {
        const palette = FLAG_PALETTES[code];
        const country = COUNTRY_BY_CODE.get(code);
        if (!palette || !country) return null;
        const last = Math.max(1, palette.colors.length - 1);
        return (
          <linearGradient
            key={code}
            id={homeFlagId(code)}
            gradientUnits="userSpaceOnUse"
            x1={country.bounds[0]}
            y1={country.bounds[1]}
            {...gradientEnd(palette.dir, country.bounds)}
          >
            {palette.colors.map((color, i) => (
              <stop key={i} offset={FIRST_STOP + (STOP_SPAN * i) / last} stopColor={color} />
            ))}
          </linearGradient>
        );
      })}
    </defs>
  );
}
