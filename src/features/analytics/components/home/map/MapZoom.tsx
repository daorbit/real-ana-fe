import { Maximize, Minus, Plus } from "lucide-react";
import classes from "@/features/analytics/components/home/map/worldCanvas.module.css";

type Props = { onZoomIn: () => void; onZoomOut: () => void; onReset: () => void };

export function MapZoom({ onZoomIn, onZoomOut, onReset }: Props) {
  return (
    <div className={classes.zoom}>
      <button type="button" aria-label="Zoom in" onClick={onZoomIn}>
        <Plus size={14} aria-hidden />
      </button>
      <button type="button" aria-label="Zoom out" onClick={onZoomOut}>
        <Minus size={14} aria-hidden />
      </button>
      <button type="button" aria-label="Show the whole world" onClick={onReset}>
        <Maximize size={14} aria-hidden />
      </button>
    </div>
  );
}
