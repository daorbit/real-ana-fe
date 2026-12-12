import { UnstyledButton } from "@mantine/core";
import { GA_CUSTOM_STARTERS, type GaCustomStarter } from "@/features/googleAnalytics/board/custom/gaStarterReports";
import { GaFormSection } from "@/features/googleAnalytics/board/picker/GaFormSection";
import classes from "@/features/googleAnalytics/board/custom/gaCustom.module.css";

export function GaCustomStarters({ onPick }: { onPick: (starter: GaCustomStarter) => void }) {
  return (
    <GaFormSection title="Start from a common report" hint="Pick one to fill in the fields below, then change anything.">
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
