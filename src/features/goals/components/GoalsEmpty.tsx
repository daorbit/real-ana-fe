import { Button } from "@mantine/core";
import { Flag, Plus } from "lucide-react";
import { StartFeatures, StartHero, StartScreen } from "@/shared/ui/start/StartScreen";
import { METRIC_MAP } from "@/features/goals/metrics";
import type { TargetInput } from "@/features/goals/types";

const PRESETS: (TargetInput & { hint: string })[] = [
  {
    name: "10K visitors this month", metric: "visitors", target: 10_000, period: "month",
    hint: "The headline number. Watch it fill in as the month goes on.",
  },
  {
    name: "500 form submissions this month", metric: "formSubmissions", target: 500, period: "month",
    hint: "Every response your lead-capture forms collect counts toward it.",
  },
  {
    name: "Average position under 5", metric: "searchPosition", target: 5, period: "quarter",
    hint: "Climb into the top half of Google's first page this quarter.",
  },
];

export function GoalsEmpty({
  canEdit,
  onCreate,
}: {
  canEdit: boolean;
  onCreate: (preset?: TargetInput) => void;
}) {
  return (
    <StartScreen>
      <StartHero
        id="goals-start-title"
        icon={Flag}
        title={canEdit ? "Set your first goal" : "No goals yet"}
        text={
          canEdit
            ? "Pick a monthly or quarterly target for traffic, leads or search ranking. Progress fills in on its own, and you'll hear about it the moment you hit it."
            : "Once an editor sets a goal, its progress shows up here for everyone."
        }
      >
        {canEdit && (
          <Button size="md" color="emerald" leftSection={<Plus size={16} />} onClick={() => onCreate()}>
            Create a goal
          </Button>
        )}
      </StartHero>

      {canEdit && (
        <StartFeatures
          id="goals-start-presets"
          title="Or start with one of these"
          sub="You can change the number and the period before saving."
          columns={3}
          items={PRESETS.map(({ hint, ...preset }) => ({
            icon: METRIC_MAP[preset.metric].icon,
            title: preset.name,
            text: hint,
            onClick: () => onCreate(preset),
          }))}
        />
      )}
    </StartScreen>
  );
}
