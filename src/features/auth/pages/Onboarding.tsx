import { Navigate } from "react-router-dom";
import { ConnectStep } from "@/features/auth/components/onboarding/connect/ConnectStep";
import { SetupHeader } from "@/features/auth/components/onboarding/SetupHeader";
import { useOnboardingFlow } from "@/features/auth/components/onboarding/useOnboardingFlow";
import { WorkspaceStep } from "@/features/auth/components/onboarding/WorkspaceStep";
import { useClaimPendingReferral } from "@/features/referrals/hooks/useClaimPendingReferral";
import { useTitle } from "@/shared/lib/useTitle";
import s from "@/features/auth/components/onboarding/Onboarding.module.css";

const STEPS = ["Workspace", "Connect data"];

export default function Onboarding() {
  useTitle("Set up");
  useClaimPendingReferral();
  const flow = useOnboardingFlow();
  const connecting = flow.step === "connect";

  if (flow.redirect) return <Navigate to={flow.redirect} replace />;

  return (
    <div className={`${s.shell} onb-form`}>
      <div className={s.main}>
        <SetupHeader
          steps={STEPS}
          step={connecting ? 1 : 0}
          standalone={flow.standalone}
          onBack={flow.onBack}
          onLeave={flow.skip}
        />
        <main className={s.body}>
          {!connecting && (
            <WorkspaceStep
              initialName={flow.progress.name}
              initialDomain={flow.progress.site?.domain ?? ""}
              saving={flow.saving}
              onSubmit={(name, domain) => void flow.submitWorkspace(name, domain)}
            />
          )}
          {connecting && !flow.pending && flow.workspaceId && flow.site && (
            <ConnectStep
              key={flow.source ?? "list"}
              workspaceId={flow.workspaceId}
              site={flow.site}
              sites={flow.sites}
              source={flow.source}
              hrefFor={flow.hrefFor}
              onBack={flow.onBack}
              onSourceDone={flow.onSourceDone}
              onFinish={() => void flow.finish()}
            />
          )}
        </main>
      </div>
    </div>
  );
}
