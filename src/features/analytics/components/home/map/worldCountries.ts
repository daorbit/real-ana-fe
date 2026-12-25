import rows from "@/features/analytics/components/home/map/worldCountries.json";
import type { Box, Point } from "@/features/analytics/components/home/map/mapView";

export type WorldCountry = {
  code: string;
  name: string;
  anchor: Point;
  bounds: Box;
  path: string;
};

export const WORLD_COUNTRIES = rows as unknown as WorldCountry[];

export const COUNTRY_BY_CODE = new Map(
  WORLD_COUNTRIES.filter((country) => country.code).map((country) => [country.code, country]),
);
