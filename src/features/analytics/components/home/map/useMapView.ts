import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { motionOff } from "@/shared/lib/motion";
import {
  betweenViews, fitCountry, wholeWorld, zoomed, type Size, type View,
} from "@/features/analytics/components/home/map/mapView";
import { COUNTRY_BY_CODE } from "@/features/analytics/components/home/map/worldCountries";

const TRAVEL_MS = 750;
const ZOOM_MS = 300;
const DRAG_THRESHOLD = 5;

type Options = {
  size: Size;
  wide: boolean;
  focus: string | null;
  focusKey: number;
  onReset: () => void;
};

function viewFor(focus: string | null, size: Size, wide: boolean): View {
  const country = focus ? COUNTRY_BY_CODE.get(focus) : undefined;
  return country ? fitCountry(country.bounds, size, wide) : wholeWorld(size, wide);
}

export function useMapView({ size, wide, focus, focusKey, onReset }: Options) {
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [moving, setMoving] = useState(false);
  const [dragging, setDragging] = useState(false);
  const current = useRef(view);
  const frame = useRef(0);
  const dragged = useRef(false);
  const release = useRef<(() => void) | null>(null);
  const seenFocus = useRef(focusKey);

  const show = useCallback((next: View) => {
    current.current = next;
    setView(next);
  }, []);

  const travelTo = useCallback(
    (to: View, duration: number) => {
      cancelAnimationFrame(frame.current);
      if (motionOff()) {
        show(to);
        setMoving(false);
        return;
      }
      const from = current.current;
      const startedAt = performance.now();
      setMoving(true);
      const step = (now: number) => {
        const progress = Math.min(1, Math.max(0, (now - startedAt) / duration));
        show(betweenViews(from, to, size, progress));
        if (progress < 1) frame.current = requestAnimationFrame(step);
        else setMoving(false);
      };
      frame.current = requestAnimationFrame(step);
    },
    [show, size],
  );

  useLayoutEffect(() => {
    if (!size.width || !size.height) return;
    if (seenFocus.current !== focusKey) {
      seenFocus.current = focusKey;
      travelTo(viewFor(focus, size, wide), TRAVEL_MS);
      return;
    }
    cancelAnimationFrame(frame.current);
    setMoving(false);
    show(viewFor(focus, size, wide));
  }, [focus, focusKey, size, wide, show, travelTo]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frame.current);
      release.current?.();
    },
    [],
  );

  const zoomBy = useCallback(
    (factor: number) => {
      const next = zoomed(current.current, factor, size, wide);
      if (next) travelTo(next, ZOOM_MS);
      else onReset();
    },
    [size, wide, travelTo, onReset],
  );

  const startDrag = useCallback(
    (event: PointerEvent<SVGSVGElement>) => {
      if (event.button !== 0) return;
      release.current?.();
      const start = { x: event.clientX, y: event.clientY };
      let origin = current.current;
      dragged.current = false;

      const move = (e: globalThis.PointerEvent) => {
        const dx = e.clientX - start.x;
        const dy = e.clientY - start.y;
        if (!dragged.current) {
          if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
          dragged.current = true;
          cancelAnimationFrame(frame.current);
          origin = current.current;
          setMoving(true);
          setDragging(true);
        }
        show({ k: origin.k, x: origin.x + dx, y: origin.y + dy });
      };
      const end = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        release.current = null;
        if (!dragged.current) return;
        setMoving(false);
        setDragging(false);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
      release.current = end;
    },
    [show],
  );

  return { view, moving, dragging, zoomBy, startDrag, wasDragged: () => dragged.current };
}
