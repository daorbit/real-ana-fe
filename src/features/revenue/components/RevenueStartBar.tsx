import { StartBar } from "@/shared/ui/start/StartBar";
import { RANGE_OPTIONS } from "../lib/revenueLabels";
import type { RevenueDays } from "../types";

export function RevenueStartBar({ days }: { days: RevenueDays }) {
  const period = RANGE_OPTIONS.find((option) => option.value === String(days))?.label;

  return (
    <StartBar
      title={`No leads or payments in the last ${period}`}
      text="Share a form to see which sources bring you money. The blurred table is sample data."
      action={{ label: "Open Lead capture", to: "/app/lead-capture" }}
    />
  );
}
