import { Button } from "@mantine/core";
import { Radar, SlidersHorizontal } from "lucide-react";
import { StartHero, StartScreen, StartSteps } from "@/shared/ui/start/StartScreen";
import type { RadarOverview } from "../types";
import { RADAR_STEPS } from "./HowItWorks";
import { scanText } from "./RadarHero";

export function RadarStartPanel({ overview, onSettings }: { overview: RadarOverview; onSettings: () => void }) {
  const scanned = Boolean(overview.lastScan);
  return (
    <StartScreen>
      <StartHero
        id="radar-start-title"
        icon={Radar}
        title={scanned ? "Nothing needs your attention right now" : "Your first check is on its way"}
        text={
          scanText(overview) ||
          "Growth Radar reads your data every morning and lists only the changes big enough to trust."
        }
      >
        <Button variant="default" leftSection={<SlidersHorizontal size={15} />} onClick={onSettings}>
          See what it checks
        </Button>
      </StartHero>

      <StartSteps label="How Growth Radar works" steps={RADAR_STEPS} />
    </StartScreen>
  );
}
