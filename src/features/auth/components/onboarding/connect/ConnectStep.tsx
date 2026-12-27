import { SourceList } from "@/features/connectData/components/SourceList";
import { useSourceStatus } from "@/features/connectData/hooks/useSourceStatus";
import type { SourceId } from "@/features/connectData/lib/sources";
import { Bricks } from "@/shared/ui/Bricks";
import type { BrickRow } from "@/shared/lib/brickRows";
import { ErrorState } from "@/shared/ui/ErrorState";
import type { Site } from "@/shared/types";
import { SetupPanel } from "../SetupPanel";
import { StepFooter } from "../StepFooter";
import { GaConnect } from "./GaConnect";
import { ScriptConnect } from "./ScriptConnect";
import { SearchConnect } from "./SearchConnect";
import s from "../Onboarding.module.css";

const LOADING_ROWS: BrickRow[] = [{ height: 96 }, { height: 92 }, { height: 92 }, { height: 92 }];

type Props = {
  workspaceId: string;
  site: Site;
  sites: Site[];
  source: SourceId | null;
  hrefFor: (source: SourceId) => string;
  onBack?: () => void;
  onSourceDone: () => void;
  onFinish: () => void;
};

export function ConnectStep({
  workspaceId,
  site,
  sites,
  source,
  hrefFor,
  onBack,
  onSourceDone,
  onFinish,
}: Props) {
  const status = useSourceStatus(workspaceId, sites);

  if (status.loading) {
    return (
      <div className={s.column} data-wide>
        <Bricks rows={LOADING_ROWS} />
      </div>
    );
  }

  const screen = { workspaceId, site, onBack, onDone: onSourceDone };
  const offered = source && status.offered.some((item) => item.id === source) ? source : null;

  const email = offered === "google-analytics" ? status.gaEmail : status.searchEmail;

  if (offered && offered !== "script" && !email) {
    return (
      <ErrorState title="Couldn't load this step" onRetry={status.retry} retrying={status.retrying} />
    );
  }
  if (offered === "google-analytics") return <GaConnect {...screen} email={email} />;
  if (offered === "search-console") return <SearchConnect {...screen} email={email} />;
  if (offered === "script") return <ScriptConnect {...screen} />;

  const started = status.connected.size > 0;

  return (
    <SetupPanel
      wide
      title="Connect your data"
      lede={started ? "Add another, or go to your dashboard." : "Pick one to start. You can add the others later."}
      footer={<StepFooter onBack={onBack} onSubmit={started ? onFinish : undefined} label="Go to Home" />}
    >
      <SourceList sources={status.offered} connected={status.connected} hrefFor={hrefFor} />
    </SetupPanel>
  );
}
