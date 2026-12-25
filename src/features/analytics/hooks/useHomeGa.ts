import { useMemo } from "react";
import { weeksOf } from "@/features/analytics/lib/homeWeeks";
import { useGaOverviewData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import { useGaWidgetSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { countryCodeByEnglishName } from "@/shared/lib/countryNames";

export function useHomeGa(workspaceId: string) {
  const source = useGaWidgetSource({ workspaceId });
  const { data, loading, failure } = useGaOverviewData(source);

  const report = useMemo(() => {
    if (!data) return null;
    const { dates, now } = weeksOf(data.daily, data.endDate, (day) => day.users);
    const countries = new Map<string, number>();
    for (const row of data.countries) {
      const code = countryCodeByEnglishName(row.key);
      if (code) countries.set(code, row.count);
    }
    return { dates, now, countries, users: data.totals.users, previousUsers: data.previous?.users ?? null };
  }, [data]);

  return { source, report, loading: source.kind === "loading" || loading, failure };
}
