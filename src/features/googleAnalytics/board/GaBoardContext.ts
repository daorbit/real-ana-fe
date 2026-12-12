import { createContext, useContext } from "react";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import type { useGaReportsData } from "@/features/googleAnalytics/widgets/useGaWidgetData";

export type GaReadySource = Extract<GaSource, { kind: "ready" }>;

export type GaBoardValue = {
  source: GaReadySource;
  reports: ReturnType<typeof useGaReportsData>;
  locked?: boolean;
  filterBy?: (dimension: string, value: string) => void;
};

export const GaBoardContext = createContext<GaBoardValue | null>(null);

export function useGaBoard(): GaBoardValue {
  const value = useContext(GaBoardContext);
  if (!value) throw new Error("useGaBoard needs GaBoardContext");
  return value;
}
