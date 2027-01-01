import { useDebouncedValue } from "@mantine/hooks";
import { useGaReportsData } from "@/features/googleAnalytics/widgets/useGaWidgetData";
import type { GaReadySource } from "@/features/googleAnalytics/board/GaBoardContext";

const SETTLE_MS = 600;

export function useGaBoardReports(source: GaReadySource, dims: string, building: boolean) {
  const [settled] = useDebouncedValue(dims, SETTLE_MS);
  const requested = building ? settled : dims;
  const reports = useGaReportsData(source, requested);
  return { ...reports, fetching: reports.fetching || requested !== dims };
}
