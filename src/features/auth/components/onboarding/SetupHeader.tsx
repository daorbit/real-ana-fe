import { ActionIcon, Anchor } from "@mantine/core";
import { ChevronLeft } from "lucide-react";
import { Wordmark } from "@/shared/ui/Brand";
import { Stepper } from "./Stepper";
import s from "./Onboarding.module.css";

type Props = {
  steps: string[];
  step: number;
  standalone: boolean;
  onBack?: () => void;
  onLeave: () => void;
};

export function SetupHeader({ steps, step, standalone, onBack, onLeave }: Props) {
  return (
    <header className={s.bar}>
      <div className={s.barStart}>
        {onBack ? (
          <ActionIcon
            className={s.barBack}
            variant="subtle"
            color="gray"
            size={40}
            radius="xl"
            onClick={onBack}
            aria-label="Back"
          >
            <ChevronLeft size={22} />
          </ActionIcon>
        ) : (
          <span className={s.barBack} aria-hidden="true" />
        )}
        <div className={s.barBrand}>
          <Wordmark />
        </div>
      </div>
      {standalone ? <span /> : <Stepper step={step} steps={steps} />}
      <div className={s.barEnd}>
        <Anchor component="button" type="button" c="dimmed" size="sm" onClick={onLeave}>
          {standalone ? (
            "Close"
          ) : (
            <>
              <span className={s.skipLong}>Skip for now</span>
              <span className={s.skipShort}>Skip</span>
            </>
          )}
        </Anchor>
      </div>
    </header>
  );
}
