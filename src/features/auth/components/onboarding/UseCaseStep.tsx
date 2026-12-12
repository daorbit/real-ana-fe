import type { UseCaseId } from "@/shared/types";
import { UseCasePicker } from "@/features/useCases/components/UseCasePicker";
import { StepFooter } from "./StepFooter";
import f from "./FormSteps.module.css";

export function UseCaseStepBody({ value, onChange }: { value: UseCaseId[]; onChange: (next: UseCaseId[]) => void }) {
  return (
    <div>
      <UseCasePicker value={value} onChange={onChange} />
      <div className={f.hint}>Pick as many as you like. You can change this later in Settings.</div>
    </div>
  );
}

export function UseCaseStepFooter({
  loading,
  selectedCount,
  onBack,
  onSubmit,
}: {
  loading: boolean;
  selectedCount: number;
  onBack: () => void;
  onSubmit: () => void;
}) {
  return (
    <StepFooter onBack={onBack} onSubmit={onSubmit} loading={loading} label={selectedCount ? "Continue" : "Skip for now"} />
  );
}
