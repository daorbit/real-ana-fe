import { UnstyledButton } from "@mantine/core";
import { GA_CUSTOM_STARTERS, type GaCustomStarter } from "@/features/googleAnalytics/board/custom/gaStarterReports";
import { GaFormSection } from "@/features/googleAnalytics/board/form/GaFormSection";
import classes from "@/features/googleAnalytics/board/custom/gaCustom.module.css";

export function GaCustomStarters({ onPick }: { onPick: (starter: GaCustomStarter) => void }) {
  return (
    <GaFormSection title="Start from an example" hint="Or pick your own dimensions and metrics below.">
      <div className={classes.starters}>
        {GA_CUSTOM_STARTERS.map((starter) => (
          <UnstyledButton key={starter.id} className={classes.starter} onClick={() => onPick(starter)}>
            {starter.label}
          </UnstyledButton>
        ))}
      </div>
    </GaFormSection>
  );
}
