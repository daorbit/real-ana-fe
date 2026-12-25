import { FlagImage } from "@/features/analytics/components/home/FlagImage";
import type { HomeLive } from "@/features/analytics/hooks/useHomeLive";
import { isCountry } from "@/features/analytics/lib/homeMetrics";
import { num } from "@/shared/lib";
import classes from "@/features/analytics/components/home/onlineNow.module.css";

const MAX_FLAGS = 3;

type Props = { online: HomeLive; active: boolean; onToggle: () => void };

export function OnlineNow({ online, active, onToggle }: Props) {
  const flags = [...online.countries]
    .filter(([code]) => isCountry(code))
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_FLAGS);

  const quiet = online.total === 0;

  return (
    <button
      type="button"
      className={classes.online}
      aria-pressed={active}
      data-quiet={quiet || undefined}
      disabled={quiet && !active}
      title={active ? "Back to today's visitors" : quiet ? undefined : "Show who is online on the map"}
      onClick={onToggle}
    >
      {quiet ? (
        "No one online now"
      ) : (
        <span>
          <b>{num(online.total)}</b> online now
        </span>
      )}
      {flags.length > 0 && (
        <span className={classes.flags}>
          {flags.map(([code]) => (
            <FlagImage key={code} code={code} />
          ))}
        </span>
      )}
    </button>
  );
}
