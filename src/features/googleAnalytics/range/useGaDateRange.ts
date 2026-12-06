import { useCallback, useEffect, useState } from "react";
import {
  GA_RANGE_PRESETS,
  customRange,
  presetRange,
  type GaDateRange,
} from "@/features/googleAnalytics/range/gaDateRange";

const KEY_PREFIX = "quantalog:ga-range:";

function load(workspaceId: string | undefined): GaDateRange {
  try {
    const raw = workspaceId ? localStorage.getItem(`${KEY_PREFIX}${workspaceId}`) : null;
    const saved = raw ? (JSON.parse(raw) as Partial<GaDateRange>) : null;
    if (saved?.preset === "custom" && saved.start && saved.end) return customRange(saved.start, saved.end);
    const preset = GA_RANGE_PRESETS.find((p) => p.id === saved?.preset);
    return presetRange(preset?.id ?? "last30");
  } catch {
    return presetRange("last30");
  }
}

export function useGaDateRange(workspaceId: string | undefined) {
  const [range, setRange] = useState<GaDateRange>(() => load(workspaceId));

  useEffect(() => setRange(load(workspaceId)), [workspaceId]);

  const change = useCallback(
    (next: GaDateRange) => {
      setRange(next);
      if (!workspaceId) return;
      try {
        localStorage.setItem(`${KEY_PREFIX}${workspaceId}`, JSON.stringify(next));
      } catch {
        return;
      }
    },
    [workspaceId],
  );

  return [range, change] as const;
}
