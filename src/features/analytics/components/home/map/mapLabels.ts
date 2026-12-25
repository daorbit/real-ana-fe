import { num } from "@/shared/lib";
import { PANEL_BOX, onScreen, type Box, type Point, type Size, type View } from "@/features/analytics/components/home/map/mapView";
import { COUNTRY_BY_CODE, WORLD_COUNTRIES } from "@/features/analytics/components/home/map/worldCountries";

export type PlacedPill = { code: string; count: number; offset: Point; shown: boolean };
export type PlacedName = { name: string; at: Point; active: boolean };

const PILL_HEIGHT = 28;
const PILL_BASE_WIDTH = 43;
const DIGIT_WIDTH = 8.4;
const PILL_GAP = 3;
const EDGE = 34;
const FULL_SCALE_WIDTH = 1100;
const MAX_PILLS = 30;

const PREFERRED: Record<string, Point> = {
  IN: [-74, 40], US: [124, 26], CN: [112, 40], GB: [-64, -8], DE: [26, 66], CA: [132, 16], SG: [-34, 48],
};
const AROUND: Point[] = [
  [66, -30], [-66, -30], [66, 34], [-66, 34], [0, -48], [0, 50], [104, 4], [-104, 4], [88, 62], [-88, 62], [88, -60], [-88, -60],
];

const LETTER_WIDTH = 7.4;
const NAME_HEIGHT = 17;
const NAME_BELOW_DOT = 16;
const UNLABELLED = new Set([
  "Br. Indian Ocean Ter.", "Fr. S. Antarctic Lands", "Somaliland", "N. Cyprus", "W. Sahara", "Siachen Glacier", "Kiribati", "Fiji",
]);

const overlaps = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

function pillPoint([x, y]: Point, [dx, dy]: Point, { width }: Size): Point {
  const inside = x >= 0 && x <= width;
  return [inside ? Math.max(EDGE, Math.min(width - EDGE, x + dx)) : x + dx, y + dy];
}

function pillBox([x, y]: Point, count: number): Box {
  const half = (PILL_BASE_WIDTH + num(count).length * DIGIT_WIDTH) / 2 + PILL_GAP;
  const tall = PILL_HEIGHT / 2 + PILL_GAP;
  return [x - half, y - tall, x + half, y + tall];
}

export function pillPosition(anchor: Point, offset: Point, size: Size): Point {
  return pillPoint(anchor, offset, size);
}

export function placePills(counts: Map<string, number>, view: View, size: Size, wide: boolean) {
  const scale = Math.min(1, Math.max(0.5, size.width / FULL_SCALE_WIDTH));
  const ranked = [...counts]
    .filter(([code]) => COUNTRY_BY_CODE.has(code))
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_PILLS);
  const taken: Box[] = wide ? [PANEL_BOX] : [];
  const dots = ranked.map(([code]) => {
    const [x, y] = onScreen(COUNTRY_BY_CODE.get(code)!.anchor, view);
    return [x - 7, y - 7, x + 7, y + 7] as Box;
  });

  const pills = ranked.map(([code, count]): PlacedPill => {
    const anchor = onScreen(COUNTRY_BY_CODE.get(code)!.anchor, view);
    const choices = PREFERRED[code] ? [PREFERRED[code], ...AROUND] : AROUND;
    for (const [dx, dy] of choices) {
      const offset: Point = [dx * scale, dy * scale];
      const box = pillBox(pillPoint(anchor, offset, size), count);
      if ([...taken, ...dots].some((other) => overlaps(box, other))) continue;
      taken.push(box);
      return { code, count, offset, shown: true };
    }
    return { code, count, offset: [0, 0], shown: false };
  });

  return { pills, taken: [...taken, ...dots] };
}

function area([x0, y0, x1, y1]: Box): number {
  return (x1 - x0) * (y1 - y0);
}

export function placeNames(counts: Map<string, number>, view: View, size: Size, taken: Box[]): PlacedName[] {
  const used: Box[] = [];
  const isActive = (code: string) => Boolean(code) && counts.has(code);

  return [...WORLD_COUNTRIES]
    .sort((a, b) => Number(isActive(b.code)) - Number(isActive(a.code)) || area(b.bounds) - area(a.bounds))
    .flatMap((country) => {
      if (UNLABELLED.has(country.name)) return [];
      const active = isActive(country.code);
      const half = (country.name.length * LETTER_WIDTH) / 2;
      const [x0, y0, x1, y1] = country.bounds;
      const [x, middle] = onScreen(country.anchor, view);
      const y = middle + (active ? NAME_BELOW_DOT : 0);
      if ((x1 - x0) * view.k < half * 2.24 || (y1 - y0) * view.k < 20) return [];
      if (x - half < 4 || x + half > size.width - 4 || y < 12 || y > size.height - 12) return [];
      const box: Box = [x - half - 3, y - NAME_HEIGHT / 2, x + half + 3, y + NAME_HEIGHT / 2];
      if (used.some((other) => overlaps(box, other)) || taken.some((other) => overlaps(box, other))) return [];
      used.push(box);
      return [{ name: country.name, at: [x, y] as Point, active }];
    });
}
