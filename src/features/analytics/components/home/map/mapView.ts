export type Box = [number, number, number, number];
export type Point = [number, number];
export type View = { k: number; x: number; y: number };
export type Size = { width: number; height: number };

type Padding = { left: number; right: number; top: number; bottom: number };

export const WORLD_WIDTH = 1000;
const WORLD_BOX: Box = [22.2, 56.6, 997.2, 496.6];
const NARROW_SPAN = 780;
const NARROW_MIDDLE = 538;
const PANEL_INSET = 118;
const MIN_FILL = 0.8;
const COUNTRY_INSET = 24;
const COUNTRY_ZOOM = 8;
const MAX_ZOOM = 14;

export const PANEL_BOX: Box = [8, 8, 210, 280];

const WIDE_PADDING: Padding = { left: 216, right: 20, top: 20, bottom: 20 };
const NARROW_PADDING: Padding = { left: 10, right: 10, top: 18, bottom: 14 };

const paddingOf = (wide: boolean) => (wide ? WIDE_PADDING : NARROW_PADDING);

export function wholeWorld({ width, height }: Size, wide: boolean): View {
  const [x0, y0, x1, y1] = WORLD_BOX;
  if (!wide) {
    const k = Math.max(width / NARROW_SPAN, height / (y1 - y0));
    return { k, x: width / 2 - k * NARROW_MIDDLE, y: -k * y0 };
  }
  const k = Math.max(
    Math.min((width - PANEL_INSET) / (x1 - x0), height / (y1 - y0)),
    (width / WORLD_WIDTH) * MIN_FILL,
  );
  return {
    k,
    x: width - k * x1 - Math.max(0, (width - PANEL_INSET - k * (x1 - x0)) / 2),
    y: -k * y0,
  };
}

export function fitCountry([x0, y0, x1, y1]: Box, { width, height }: Size, wide: boolean): View {
  const pad = paddingOf(wide);
  const roomX = width - pad.left - pad.right - COUNTRY_INSET * 2;
  const roomY = height - pad.top - pad.bottom - COUNTRY_INSET * 2;
  const cap = wholeWorld({ width, height }, wide).k * COUNTRY_ZOOM;
  const k = Math.min(roomX / (x1 - x0), roomY / (y1 - y0), cap);
  return {
    k,
    x: pad.left + COUNTRY_INSET + (roomX - k * (x0 + x1)) / 2,
    y: pad.top + COUNTRY_INSET + (roomY - k * (y0 + y1)) / 2,
  };
}

export function zoomed(view: View, factor: number, size: Size, wide: boolean): View | null {
  const pad = paddingOf(wide);
  const base = wholeWorld(size, wide).k;
  const k = Math.max(base, Math.min(base * MAX_ZOOM, view.k * factor));
  if (k === base) return null;
  const middleX = (pad.left + size.width - pad.right) / 2;
  const middleY = size.height / 2;
  return {
    k,
    x: middleX - ((middleX - view.x) * k) / view.k,
    y: middleY - ((middleY - view.y) * k) / view.k,
  };
}

export function betweenViews(from: View, to: View, { width, height }: Size, progress: number): View {
  if (progress >= 1) return to;
  const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2;
  const middleX = width / 2;
  const middleY = height / 2;
  const startX = (middleX - from.x) / from.k;
  const startY = (middleY - from.y) / from.k;
  const endX = (middleX - to.x) / to.k;
  const endY = (middleY - to.y) / to.k;
  const k = from.k * (to.k / from.k) ** eased;
  const travel = Math.abs(to.k - from.k) < 1e-6 ? eased : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k);
  return {
    k,
    x: middleX - k * (startX + (endX - startX) * travel),
    y: middleY - k * (startY + (endY - startY) * travel),
  };
}

export function onScreen([x, y]: Point, view: View): Point {
  return [x * view.k + view.x, y * view.k + view.y];
}
