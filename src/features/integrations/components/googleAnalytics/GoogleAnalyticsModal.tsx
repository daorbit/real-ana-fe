import { Badge, Button, Group, Text } from "@mantine/core";
import { Check, ExternalLink } from "lucide-react";
import type { GoogleAnalyticsStatus } from "@/shared/types";
import { GA_APP_ID, gaReportUrl } from "@/features/googleAnalytics/gaApp";
import { IntegrationStudio } from "../studio/IntegrationStudio";
import { AsideBlock, SecureNote, StudioHero, StudioSection } from "../studio/StudioParts";
import { appGuideUrl } from "../../lib/links";
import { GaPropertyChooser } from "./GaPropertyChooser";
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
  onConnect: () => void;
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
          Quantalog only reads your Google Analytics reports and never changes your property. Tokens are encrypted, and
          disconnecting deletes the saved GA4 numbers.
        </SecureNote>
      </AsideBlock>
    </>
  );
}

function ConnectedBody({
  workspaceId,
  status,
  expired,
  canManage,
}: {
  workspaceId: string;
  status: GoogleAnalyticsStatus;
  expired: boolean;
  canManage: boolean;
}) {
  const connection = status.connection;
  const propertyId = connection?.propertyId ?? "";

  return (
    <>
      <StudioHero
        state={expired ? "saved" : propertyId ? "live" : "saved"}
        pill={expired ? "Sign-in expired" : propertyId ? undefined : "Pick a property"}
        title={expired ? "Sign in to Google again" : propertyId ? "Google Analytics is connected" : "Pick your GA4 property"}
        description={
          expired
            ? connection?.statusMessage || "Your Google sign-in expired. Sign in again to keep your GA4 widgets updating."
            : propertyId
              ? "Add the Google Analytics widgets from Customize on Home or in any dashboard."
              : "Choose which GA4 property the Google Analytics widgets show for this workspace."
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
      {canManage && !expired && (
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
          <GaPropertyChooser workspaceId={workspaceId} current={propertyId || undefined} />
        </StudioSection>
      )}
    </>
  );
}

function DisconnectedBody({ canManage }: { canManage: boolean }) {
  return (
    <>
      <StudioHero
        state="off"
        title="Connect Google Analytics"
        description={
          canManage
            ? "Sign in with the Google account that can view your GA4 property, then pick the property to show."
            : "Only workspace admins can connect Google Analytics. Ask an admin to connect it here."
        }
      />
      <StudioSection title="Google will ask you to allow" description="A Google window opens to finish the connection.">
        <Text size="sm" fw={550}>
          See and download your Google Analytics data
        </Text>
        <Text size="xs" c="dimmed" mt={4}>
          Read-only access. Use an account with at least Viewer access to the GA4 property.
        </Text>
      </StudioSection>
    </>
  );
}

export function GoogleAnalyticsModal({
  opened,
  workspaceId,
  status,
  busy,
  canManage,
  onClose,
  onConnect,
  onDisconnect,
}: Props) {
  const connection = status?.connection;
  const active = Boolean(status?.connected && connection?.status === "active");
  const expired = Boolean(connection) && !active;

  const footer = (
    <Group justify="space-between" wrap="nowrap">
      {canManage && connection ? (
        <Button type="button" variant="subtle" color="red" onClick={onDisconnect} disabled={busy}>
          Disconnect
        </Button>
      ) : (
        <Button type="button" variant="default" onClick={onClose}>
          {active ? "Close" : "Cancel"}
        </Button>
      )}
      <Group gap="xs" wrap="nowrap">
        {active && canManage && (
          <Button type="button" variant="default" onClick={onConnect} disabled={busy}>
            Switch account
          </Button>
        )}
        {active ? (
          <Button type="button" onClick={onClose}>
            Done
          </Button>
        ) : (
          canManage && (
            <Button type="button" onClick={onConnect} loading={busy}>
              {expired ? "Sign in to Google again" : "Continue to Google"}
            </Button>
          )
        )}
      </Group>
    </Group>
  );

  return (
    <IntegrationStudio
      opened={opened}
      onClose={onClose}
      brand={GA_APP_ID}
      title="Google Analytics"
      docsUrl={appGuideUrl(GA_APP_ID)}
      subtitle={connection?.googleEmail || "GA4 data for your widgets"}
      badge={
        active ? (
          <Badge color="teal" variant="light" size="sm">Connected</Badge>
        ) : expired ? (
          <Badge color="orange" variant="light" size="sm">Sign-in expired</Badge>
        ) : (
          <Badge color="gray" variant="light" size="sm">Not connected</Badge>
        )
      }
      aside={<Aside />}
      footer={footer}
    >
      {status && connection ? (
        <ConnectedBody workspaceId={workspaceId} status={status} expired={expired} canManage={canManage} />
      ) : (
        <DisconnectedBody canManage={canManage} />
      )}
    </IntegrationStudio>
  );
}
