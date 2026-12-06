import { skipToken } from "@reduxjs/toolkit/query";
import { Button } from "@mantine/core";
import { useGetGoogleAnalyticsStatusQuery } from "@/app/store";
import { usePermissions } from "@/features/workspace/context";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { gaSetupCopy } from "@/features/googleAnalytics/setup/gaSetupCopy";
import { ConnectStart } from "@/features/integrations/components/serviceAccount/ConnectStart";
import { ConnectStepCard } from "@/features/integrations/components/serviceAccount/ConnectStepCard";
import { ServiceAccountSetup } from "@/features/integrations/components/serviceAccount/ServiceAccountSetup";
import { GaPropertyForm } from "@/features/integrations/components/googleAnalytics/GaPropertyForm";
import { GOOGLE_ANALYTICS_STEPS, GOOGLE_ANALYTICS_URL } from "@/features/integrations/lib/serviceAccountSteps";

const GA_LOGO = "/brands/google-analytics.svg";
const NOTE = "No Google sign-in. Quantalog reads your property as a Viewer and never changes your GA4 settings.";

export function GaSetupScreen({ workspaceId, source }: { workspaceId?: string; source: GaSource }) {
  const { canAdmin } = usePermissions();
  const copy = gaSetupCopy(source, canAdmin);
  const { data: status, isFetching, refetch } = useGetGoogleAnalyticsStatusQuery(workspaceId ?? skipToken);
  const setup = copy.action === "setup" && workspaceId;

  return (
    <ConnectStart
      logo={GA_LOGO}
      title={copy.title}
      text={copy.text}
      note={setup ? NOTE : undefined}
      action={
        copy.action === "retry" ? (
          <Button size="md" loading={isFetching} onClick={() => void refetch()}>
            Try again
          </Button>
        ) : undefined
      }
    >
      {setup && (
        <>
          <ConnectStepCard
            title="Add Quantalog to GA4"
            text="In GA4, open Admin, then Property access management, and add this email as a Viewer."
          >
            <ServiceAccountSetup
              email={status?.serviceAccountEmail ?? ""}
              steps={GOOGLE_ANALYTICS_STEPS}
              showSteps={false}
              consoleUrl={GOOGLE_ANALYTICS_URL}
              consoleLabel="Open Google Analytics"
            />
          </ConnectStepCard>
          <ConnectStepCard
            title="Connect your property"
            text="Paste the property ID and Quantalog checks that it can read it."
          >
            <GaPropertyForm
              workspaceId={workspaceId}
              current={status?.connection?.propertyId || undefined}
            />
          </ConnectStepCard>
        </>
      )}
    </ConnectStart>
  );
}
