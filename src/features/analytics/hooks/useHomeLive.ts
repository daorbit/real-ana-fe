import { useMemo } from "react";
import { useDemo } from "@/features/demo/context";
import { demoLive } from "@/features/demo/demoStats";
import { useDemoTick } from "@/features/demo/useDemoTick";
import { useLive } from "@/features/analytics/hooks/useLive";
import { ALL_SITES } from "@/features/analytics/lib/siteScope";

export type HomeLive = {
  total: number;
  countries: Map<string, number>;
  visitorIds: Set<string>;
};

export function useHomeLive(workspaceId: string | undefined) {
  const { live, liveCountries, audience, refetch } = useLive(workspaceId, undefined, ALL_SITES);
  const { demo } = useDemo();
  const tick = useDemoTick(demo);

  const online = useMemo<HomeLive>(() => {
    const sample = demo && tick >= 0 ? demoLive() : null;
    const visitors = sample ? [] : (audience?.visitors ?? []);
    const countries = new Map<string, number>();
    if (visitors.length) {
      for (const visitor of visitors) countries.set(visitor.country, (countries.get(visitor.country) ?? 0) + 1);
    } else {
      for (const row of sample?.liveCountries ?? liveCountries) countries.set(row.key, row.count);
    }
    return { total: sample?.live ?? live, countries, visitorIds: new Set(visitors.map((visitor) => visitor.id)) };
  }, [demo, tick, live, liveCountries, audience]);

  return { online, refetch };
}
