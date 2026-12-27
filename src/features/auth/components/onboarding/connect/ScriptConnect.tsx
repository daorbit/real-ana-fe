import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useMediaQuery } from "@mantine/hooks";
import { api, type AppDispatch } from "@/app/store";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import { SendToDeveloperButton } from "@/features/workspace/components/SendToDeveloperButton";
import { getFramework, type FrameworkId } from "@/features/workspace/frameworks";
import { useInstallCheck } from "@/features/workspace/useInstallStatus";
import type { Site } from "@/shared/types";
import { SiteFavicon } from "@/shared/ui/SiteFavicon";
import { SetupPanel } from "../SetupPanel";
import { StepFooter } from "../StepFooter";
import { OpenSiteLink } from "./OpenSiteLink";
import { ResultPanel } from "./ResultPanel";
import { ScriptGuide } from "./ScriptGuide";
import { ScriptPhoneActions } from "./ScriptPhoneActions";
import { JOINT_LOGO_SIZE } from "./SourceJoint";
import { VerifyingPanel } from "./VerifyingPanel";
import c from "./Connect.module.css";

const CHECKS = [
  { label: "The code is in the right place" },
  { label: "Your site is published" },
  { label: "No ad blocker in that tab" },
];

type Props = { workspaceId: string; site: Site; onBack?: () => void; onDone: () => void };

export function ScriptConnect({ workspaceId, site, onBack, onDone }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const phone = useMediaQuery("(max-width: 48em)", false, { getInitialValueInEffect: false });
  const [framework, setFramework] = useState<FrameworkId>(() => getFramework(site.framework).id);
  const { phase, start, cancel } = useInstallCheck(workspaceId, site.siteId);
  const guide = getFramework(framework);
  const snippet = guide.code(site.siteId, site.trackerOptions ?? {});
  const siteLogo = (
    <SiteFavicon domain={site.domain} logoUrl={site.logoUrl} framework={framework} size={JOINT_LOGO_SIZE} />
  );

  useEffect(() => {
    if (phase !== "installed") return;
    dispatch(api.util.invalidateTags([{ type: "Site", id: `LIST-${workspaceId}` }]));
  }, [phase, workspaceId, dispatch]);

  if (phase === "listening") {
    return (
      <VerifyingPanel
        source="script"
        logo={siteLogo}
        title="Waiting for your first visit"
        lede="Open your site in a new tab. We'll catch it here."
        facts={[
          { label: "Website", value: site.domain },
          { label: "First visit", value: "Waiting", state: "wait" },
        ]}
        link={{ label: `Open ${site.domain}`, href: `https://${site.domain}` }}
        onCancel={cancel}
      />
    );
  }

  if (phase === "installed") {
    return (
      <ResultPanel
        verified
        source="script"
        logo={siteLogo}
        title="Your site is live"
        lede="Visits are reaching Quantalog."
        facts={[
          { label: "Website", value: site.domain, state: "ok" },
          { label: "First visit", value: "Received", state: "ok" },
        ]}
        onBack={cancel}
        onNext={onDone}
      />
    );
  }

  if (phase === "not-found") {
    return (
      <ResultPanel
        source="script"
        logo={siteLogo}
        verified={false}
        title="No visit yet"
        lede="Check these three things, then open your site again."
        facts={CHECKS}
        onBack={cancel}
        onNext={() => void start()}
      >
        <div className={c.buttons}>
          <OpenSiteLink domain={site.domain} />
          <SendToDeveloperButton domain={site.domain} guide={guide} snippet={snippet} size="sm" />
        </div>
      </ResultPanel>
    );
  }

  return (
    <SetupPanel
      wide
      above={<SourceLogo source="script" size={48} />}
      title="Add the Quantalog script"
      lede={phone ? "One line of code. It's easiest on a computer." : undefined}
      footer={<StepFooter onBack={onBack} onSubmit={() => void start()} label={phone ? "I've added it" : "Verify"} />}
    >
      {phone ? (
        <ScriptPhoneActions domain={site.domain} guide={guide} snippet={snippet} />
      ) : (
        <ScriptGuide domain={site.domain} guide={guide} snippet={snippet} onFramework={setFramework} />
      )}
    </SetupPanel>
  );
}
