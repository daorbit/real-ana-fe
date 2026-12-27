import { useLazyGetSearchConsolePropertiesQuery, useLinkSearchConsolePropertyMutation } from "@/app/store";
import { useAuth } from "@/features/auth/context";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import { SEARCH_CONSOLE_URL } from "@/features/integrations/lib/serviceAccountSteps";
import { propertyLabel } from "@/features/searchConsole/searchMetrics";
import type { SearchConsolePropertyOption, Site } from "@/shared/types";
import { SetupPanel } from "../SetupPanel";
import { StepFooter } from "../StepFooter";
import { CopyEmail } from "./CopyEmail";
import { EmailStepsRow } from "./EmailStepsRow";
import { GoogleFailed } from "./GoogleFailed";
import { GuideStep } from "./GuideStep";
import { useSourceVerify } from "./hooks/useSourceVerify";
import { googleStepsHref } from "./lib/setupEmail";
import { SourceAccessError } from "./lib/verifyFailure";
import { ResultPanel } from "./ResultPanel";
import { VerifyingPanel } from "./VerifyingPanel";
import c from "./Connect.module.css";

const ACCESS_LABELS: Record<string, string> = {
  siteOwner: "Owner",
  siteFullUser: "Full",
  siteRestrictedUser: "Restricted",
};

function bestProperty(properties: SearchConsolePropertyOption[]): SearchConsolePropertyOption | undefined {
  const matching = properties.filter((property) => property.matches);
  return matching.find((property) => property.propertyUrl.startsWith("sc-domain:")) ?? matching[0];
}

type Props = { workspaceId: string; site: Site; email: string; onBack?: () => void; onDone: () => void };

export function SearchConnect({ workspaceId, site, email, onBack, onDone }: Props) {
  const { user } = useAuth();
  const [loadProperties] = useLazyGetSearchConsolePropertiesQuery();
  const [linkProperty] = useLinkSearchConsolePropertyMutation();

  const { state, verify, reset } = useSourceVerify(async () => {
    const target = { workspaceId, siteId: site.siteId };
    const { properties } = await loadProperties(target).unwrap();
    const property = bestProperty(properties);
    if (!property) throw new SourceAccessError();
    const linked = await linkProperty({ ...target, propertyUrl: property.propertyUrl }).unwrap();
    return { name: propertyLabel(linked.propertyUrl), access: ACCESS_LABELS[property.permissionLevel] ?? "Added" };
  });

  if (state.phase === "verifying") {
    return (
      <VerifyingPanel
        source="search-console"
        title="Verifying Search Console"
        lede="This takes a few seconds."
        facts={[
          { label: "Property", value: "Looking", state: "wait" },
          { label: "Website", value: site.domain },
          { label: "Access", value: "Checking", state: "wait" },
        ]}
        onCancel={reset}
      />
    );
  }

  if (state.phase === "verified") {
    return (
      <ResultPanel
        verified
        source="search-console"
        title="Search Console is verified"
        lede="We only read your searches. Nothing in Google changes."
        facts={[
          { label: "Property", value: state.result.name, state: "ok" },
          { label: "Website", value: site.domain, state: "ok" },
          { label: "Access", value: state.result.access, state: "ok" },
        ]}
        onBack={reset}
        onNext={onDone}
      />
    );
  }

  if (state.phase === "failed") {
    return (
      <GoogleFailed
        source="search-console"
        failure={state.failure}
        title="We can't see your property yet"
        facts={[
          { label: "Website", value: site.domain },
          { label: "Property", value: state.failure.access ? "Not found" : "Not linked", state: "bad" },
        ]}
        email={email}
        onBack={reset}
        onRetry={() => void verify()}
      />
    );
  }

  return (
    <SetupPanel
      wide
      above={<SourceLogo source="search-console" size={48} />}
      title="Connect Search Console"
      footer={<StepFooter onBack={onBack} onSubmit={() => void verify()} label="Verify" />}
    >
      <div className={c.steps}>
        <GuideStep
          title="Add this email as a user"
          path={["Settings", "Users and permissions"]}
          link={{ label: "Open Search Console", href: SEARCH_CONSOLE_URL }}
        >
          <CopyEmail email={email} />
          <p className={c.note}>We find your property on our own.</p>
        </GuideStep>
        <EmailStepsRow href={googleStepsHref("search-console", user?.email ?? "", email)} />
      </div>
    </SetupPanel>
  );
}
