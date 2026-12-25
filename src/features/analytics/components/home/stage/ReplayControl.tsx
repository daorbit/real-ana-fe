import { Pause, Play, X } from "lucide-react";
import { hourLabel } from "@/features/analytics/lib/homeWeeks";
import classes from "@/features/analytics/components/home/stage/homeStage.module.css";

type Props = {
  hour: number | null;
  playing: boolean;
  disabled: boolean;
  onToggle: () => void;
  onClear: () => void;
};

export function ReplayControl({ hour, playing, disabled, onToggle, onClear }: Props) {
  const Icon = playing ? Pause : Play;

  return (
    <div className={classes.replay}>
      <button type="button" disabled={disabled} onClick={onToggle}>
        <Icon size={9} fill="currentColor" aria-hidden />
        {playing ? "Pause" : hour === null ? "Replay" : "Play on"}
      </button>
      {hour !== null && (
        <>
          <time>{hourLabel(hour)}</time>
          <button type="button" aria-label="Show the whole day" title="Show the whole day" onClick={onClear}>
            <X size={12} aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}
