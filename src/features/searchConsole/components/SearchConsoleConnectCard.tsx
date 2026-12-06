import { Button } from "@mantine/core";
import { ConnectStart } from "@/features/integrations/components/serviceAccount/ConnectStart";
import { ConnectStepCard } from "@/features/integrations/components/serviceAccount/ConnectStepCard";
import { ServiceAccountSetup } from "@/features/integrations/components/serviceAccount/ServiceAccountSetup";
import { PropertyChooser } from "@/features/integrations/components/searchConsole/PropertyChooser";
import { SEARCH_CONSOLE_STEPS, SEARCH_CONSOLE_URL } from "@/features/integrations/lib/serviceAccountSteps";

export type ConnectVariant = "connect" | "ask-admin" | "not-configured" | "reconnect";

const LOGO = "/brands/google-search-console.svg";
const NOTE = "No Google sign-in. Quantalog only reads your property, and you can remove its access at any time.";

const COPY: Record<ConnectVariant, { title: string; body: string }> = {
  connect: {
    title: "See how people find you on Google",
    body: "Clicks, rankings, search queries and indexed pages from Google Search Console, right next to your traffic.",
  },
  "ask-admin": {
    title: "Search visibility isn't connected yet",
    body: "A workspace admin can connect Google Search Console to show clicks, rankings and the searches that bring people in.",
  },
  "not-configured": {
    title: "Search visibility isn't available yet",
    body: "Google Search Console hasn't been set up on this deployment. An administrator needs to add the Google service account.",
  },
  reconnect: {
    title: "Quantalog lost access to Search Console",
    body: "Check that Quantalog's email is still a user on your property in Search Console, then link it again.",
  },
};

interface Props {
  variant: ConnectVariant;
  message?: string;
  workspaceId?: string;
  siteId?: string;
  email?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

export function SearchConsoleConnectCard({ variant, message, workspaceId, siteId, email, onRetry, retrying }: Props) {
  const copy = COPY[variant];
  const canSetUp = (variant === "connect" || variant === "reconnect") && workspaceId && siteId;

  return (
    <ConnectStart
      logo={LOGO}
      title={copy.title}
      text={message || copy.body}
      note={canSetUp ? NOTE : undefined}
      action={
        variant === "reconnect" && onRetry ? (
          <Button size="md" variant="default" loading={retrying} onClick={onRetry}>
            Check again
          </Button>
        ) : undefined
      }
    >
      {canSetUp && (
        <>
          <ConnectStepCard
            title="Add Quantalog to Search Console"
            text="In Search Console, open Settings, then Users and permissions, and add this email with Restricted access."
          >
            <ServiceAccountSetup
              email={email ?? ""}
              steps={SEARCH_CONSOLE_STEPS}
              showSteps={false}
              consoleUrl={SEARCH_CONSOLE_URL}
              consoleLabel="Open Search Console"
            />
          </ConnectStepCard>
          <ConnectStepCard
            title="Link your property"
            text="Once the email is added, pick the property for this website."
          >
            <PropertyChooser workspaceId={workspaceId} siteId={siteId} inline onDone={() => undefined} />
          </ConnectStepCard>
        </>
      )}
    </ConnectStart>
  );
}
