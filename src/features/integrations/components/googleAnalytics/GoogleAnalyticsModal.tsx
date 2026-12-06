import { Badge, Button, Group } from "@mantine/core";
import { Check, ExternalLink } from "lucide-react";
import type { GoogleAnalyticsStatus } from "@/shared/types";
import { GA_APP_ID, gaReportUrl } from "@/features/googleAnalytics/gaApp";
import { IntegrationStudio } from "../studio/IntegrationStudio";
import { AsideBlock, SecureNote, StudioHero, StudioSection } from "../studio/StudioParts";
import { ServiceAccountSetup } from "../serviceAccount/ServiceAccountSetup";
import { appGuideUrl } from "../../lib/links";
import { GOOGLE_ANALYTICS_STEPS, GOOGLE_ANALYTICS_URL } from "../../lib/serviceAccountSteps";
import { GaPropertyForm } from "./GaPropertyForm";
import classes from "../SearchConsoleModal.module.css";

const GIVES_YOU = [
  "Users, new users, sessions, views and engagement rate",
  "Users and sessions over time, next to your Quantalog numbers",
  "Top pages, channels, countries and devices",
  "Key events and users active right now",
];

interface Props {
  opened: boolean;
  workspaceId: string;
  status: GoogleAnalyticsStatus | undefined;
  busy: boolean;
  canManage: boolean;
  onClose: () => void;
  onDisconnect: () => void;
}

function Aside() {
  return (
    <>
      <AsideBlock label="What you get">
        <ul className={classes.list}>
          {GIVES_YOU.map((item) => (
            <li key={item}>
              <Check size={14} className={classes.check} />
              {item}
            </li>
          ))}
        </ul>
      </AsideBlock>
      <AsideBlock label="Security">
        <SecureNote>
          No Google sign-in. Quantalog's email gets Viewer access, so it only reads reports and never changes your
          property. The property must track a website in this workspace. Remove the email in GA4 or disconnect here at
          any time.
        </SecureNote>
      </AsideBlock>
    </>
  );
}

function Body({ workspaceId, status, canManage }: { workspaceId: string; status: GoogleAnalyticsStatus; canManage: boolean }) {
  const connection = status.connection;
  const propertyId = connection?.propertyId ?? "";

  return (
    <>
      <StudioHero
        state={propertyId ? "live" : "off"}
        title={propertyId ? "Google Analytics is connected" : "Connect Google Analytics"}
        description={
          !canManage
            ? "Only workspace admins can connect Google Analytics. Ask an admin to set it up here."
            : propertyId
              ? "Your GA4 widgets read this property. Add them on Home or in any dashboard."
              : "Add Quantalog's email as a Viewer on your GA4 property, then paste its property ID."
        }
        stats={
          propertyId
            ? [
                { label: "Property", value: connection?.propertyName || propertyId },
                { label: "Property ID", value: propertyId },
              ]
            : []
        }
      />
      {canManage && (
        <>
          <StudioSection
            title={propertyId ? "Quantalog's access" : "Give Quantalog access"}
            description={
              propertyId
                ? "Quantalog reads your property as this Viewer. Remove it in GA4 to stop access."
                : "Do this once in Google Analytics."
            }
          >
            <ServiceAccountSetup
              email={status.serviceAccountEmail}
              steps={GOOGLE_ANALYTICS_STEPS}
              showSteps={!propertyId}
              consoleUrl={GOOGLE_ANALYTICS_URL}
              consoleLabel="Open Google Analytics"
            />
          </StudioSection>
          <StudioSection
            title="GA4 property"
            description="Every Google Analytics widget in this workspace reads this property."
            action={
              propertyId ? (
                <Button
                  component="a"
                  href={gaReportUrl(propertyId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  size="xs"
                  variant="subtle"
                  rightSection={<ExternalLink size={13} />}
                >
                  Open in GA4
                </Button>
              ) : undefined
            }
          >
            <GaPropertyForm key={propertyId} workspaceId={workspaceId} current={propertyId || undefined} />
          </StudioSection>
        </>
      )}
    </>
  );
}

export function GoogleAnalyticsModal({ opened, workspaceId, status, busy, canManage, onClose, onDisconnect }: Props) {
  const connection = status?.connection;
  const active = Boolean(status?.connected && connection?.propertyId);

  const footer = (
    <Group justify="space-between" wrap="nowrap">
      {canManage && connection ? (
        <Button type="button" variant="subtle" color="red" onClick={onDisconnect} disabled={busy}>
          Disconnect
        </Button>
      ) : (
        <Button type="button" variant="default" onClick={onClose}>
          Close
        </Button>
      )}
      {active && (
        <Button type="button" onClick={onClose}>
          Done
        </Button>
      )}
    </Group>
  );

  return (
    <IntegrationStudio
      opened={opened}
      onClose={onClose}
      brand={GA_APP_ID}
      title="Google Analytics"
      docsUrl={appGuideUrl(GA_APP_ID)}
      subtitle="GA4 data for your widgets"
      badge={
        active ? (
          <Badge color="teal" variant="light" size="sm">Connected</Badge>
        ) : (
          <Badge color="gray" variant="light" size="sm">Not connected</Badge>
        )
      }
      aside={<Aside />}
      footer={footer}
    >
      {status && <Body workspaceId={workspaceId} status={status} canManage={canManage} />}
    </IntegrationStudio>
  );
}
