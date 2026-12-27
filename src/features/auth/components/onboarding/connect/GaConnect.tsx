import { useState } from "react";
import { useSetGoogleAnalyticsPropertyMutation } from "@/app/store";
import { useAuth } from "@/features/auth/context";
import { SourceLogo } from "@/features/connectData/components/SourceLogo";
import { cleanPropertyId, isPropertyId } from "@/features/integrations/lib/gaPropertyId";
import { GOOGLE_ANALYTICS_URL } from "@/features/integrations/lib/serviceAccountSteps";
import type { Site } from "@/shared/types";
import { BigField } from "../BigField";
import { SetupPanel } from "../SetupPanel";
import { StepFooter } from "../StepFooter";
import { CopyEmail } from "./CopyEmail";
import { EmailStepsRow } from "./EmailStepsRow";
import { GoogleFailed } from "./GoogleFailed";
import { GuideStep } from "./GuideStep";
import { useSourceVerify } from "./hooks/useSourceVerify";
import { googleStepsHref } from "./lib/setupEmail";
import { ResultPanel } from "./ResultPanel";
import { VerifyingPanel } from "./VerifyingPanel";
import c from "./Connect.module.css";

type Props = { workspaceId: string; site: Site; email: string; onBack?: () => void; onDone: () => void };

export function GaConnect({ workspaceId, site, email, onBack, onDone }: Props) {
  const { user } = useAuth();
  const [saveProperty] = useSetGoogleAnalyticsPropertyMutation();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const propertyId = cleanPropertyId(value);
  const { state, verify, reset } = useSourceVerify(() => saveProperty({ workspaceId, propertyId }).unwrap());

  const submit = () => {
    if (isPropertyId(propertyId)) return void verify();
    setError("Enter the numbers-only ID from Property details.");
  };

  if (state.phase === "verifying") {
    return (
      <VerifyingPanel
        source="google-analytics"
        title="Verifying Google Analytics"
        lede="This takes a few seconds."
        facts={[
          { label: "Property", value: propertyId },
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
        source="google-analytics"
        title="Google Analytics is verified"
        lede="We only read your numbers. Nothing in GA4 changes."
        facts={[
          { label: "Property", value: state.result.propertyName, state: "ok" },
          { label: "Website", value: site.domain, state: "ok" },
          { label: "Access", value: "Viewer", state: "ok" },
        ]}
        onBack={reset}
        onNext={onDone}
      />
    );
  }

  if (state.phase === "failed") {
    const { access } = state.failure;
    return (
      <GoogleFailed
        source="google-analytics"
        failure={state.failure}
        title="We can't read this property yet"
        facts={[
          { label: "Property", value: propertyId, state: access ? undefined : "bad" },
          ...(access ? [{ label: "Access", value: "Not yet", state: "bad" as const }] : []),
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
      above={<SourceLogo source="google-analytics" size={48} />}
      title="Connect Google Analytics"
      footer={<StepFooter onBack={onBack} onSubmit={submit} label="Verify" />}
    >
      <div className={c.steps}>
        <GuideStep
          label="Step 1"
          title="Add this email as a Viewer"
          path={["Admin", "Property access management"]}
          link={{ label: "Open GA4", href: GOOGLE_ANALYTICS_URL }}
        >
          <CopyEmail email={email} />
        </GuideStep>
        <GuideStep label="Step 2" title="Paste your property ID" path={["Admin", "Property details"]}>
          <BigField
            id="onb-ga-property"
            aria-label="Property ID"
            placeholder="345678901"
            inputMode="numeric"
            autoComplete="off"
            translate="no"
            error={error}
            value={value}
            onValue={(next) => {
              setValue(next);
              setError(null);
            }}
            onEnter={submit}
          />
        </GuideStep>
        <EmailStepsRow href={googleStepsHref("google-analytics", user?.email ?? "", email)} />
      </div>
    </SetupPanel>
  );
}
