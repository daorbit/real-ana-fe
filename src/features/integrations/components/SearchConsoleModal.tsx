import { useMemo } from "react";
import { Badge, Button, Group } from "@mantine/core";
import { Check, ExternalLink } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSites } from "@/features/workspace/useSites";
import type { SearchConsoleStatus } from "@/shared/types";
import { IntegrationStudio } from "./studio/IntegrationStudio";
import { AsideBlock, SecureNote, StudioHero, StudioSection } from "./studio/StudioParts";
import { SitesTable } from "./searchConsole/SitesTable";
import { ServiceAccountSetup } from "./serviceAccount/ServiceAccountSetup";
import { appGuideUrl } from "../lib/links";
import { SEARCH_CONSOLE_STEPS, SEARCH_CONSOLE_URL } from "../lib/serviceAccountSteps";
import classes from "./SearchConsoleModal.module.css";

const SEARCH_VISIBILITY_PATH = "/app/search-visibility";

const GIVES_YOU = [
  "Clicks, impressions, CTR and average position over time",
  "The searches people use to find each site",
  "Which pages rank, and where they are climbing or slipping",
  "Sitemap status, and URL inspection for any page",
];

interface Props {
  opened: boolean;
  workspaceId: string;
  status: SearchConsoleStatus | undefined;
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
          No Google sign-in. You give Quantalog's email access to each property, and remove it in Search Console at any
          time. A property only links to a website it covers, and disconnecting deletes the saved search data.
        </SecureNote>
      </AsideBlock>
    </>
  );
}

function Body({ workspaceId, status, canManage }: { workspaceId: string; status: SearchConsoleStatus; canManage: boolean }) {
  const { sites } = useSites(workspaceId);
  const webSites = useMemo(() => sites.filter((site) => site.platform !== "app"), [sites]);
  const links = useMemo(() => new Map(status.links.map((link) => [link.siteId, link.propertyUrl])), [status.links]);
  const linked = webSites.filter((site) => links.has(site.siteId)).length;
  const live = status.connected && linked > 0;

  return (
    <>
      <StudioHero
        state={live ? "live" : "off"}
        title={live ? "Search Console is connected" : "Connect Google Search Console"}
        description={
          !canManage
            ? "Only workspace admins can connect Google Search Console. Ask an admin to set it up here."
            : live && linked === webSites.length
              ? "Every website is linked. Search visibility shows Google data for all of them."
              : "Add Quantalog's email to your property in Search Console, then link each website to its property."
        }
        stats={
          live
            ? [
                { label: "Websites", value: webSites.length },
                { label: "Linked to Search Console", value: linked, tone: "ok" },
                {
                  label: "Need a property",
                  value: webSites.length - linked,
                  tone: webSites.length - linked ? "warn" : undefined,
                },
              ]
            : []
        }
      />
      {canManage && (
        <StudioSection
          title={live ? "Quantalog's access" : "Give Quantalog access"}
          description={
            live
              ? "Add this email to any other property you want to link here."
              : "Do this once for each Search Console property you want to see here."
          }
        >
          <ServiceAccountSetup
            email={status.serviceAccountEmail}
            steps={SEARCH_CONSOLE_STEPS}
            showSteps={!live}
            consoleUrl={SEARCH_CONSOLE_URL}
            consoleLabel="Open Search Console"
          />
        </StudioSection>
      )}
      <SitesTable workspaceId={workspaceId} sites={webSites} links={links} canManage={canManage} />
    </>
  );
}

export function SearchConsoleModal({ opened, workspaceId, status, busy, canManage, onClose, onDisconnect }: Props) {
  const navigate = useNavigate();
  const active = Boolean(status?.connected && status.links.length > 0);
  const openSearchVisibility = () => {
    onClose();
    navigate(SEARCH_VISIBILITY_PATH);
  };

  const footer = (
    <Group justify="space-between" wrap="nowrap">
      {canManage && status?.connected ? (
        <Button type="button" variant="subtle" color="red" onClick={onDisconnect} disabled={busy}>
          Disconnect
        </Button>
      ) : (
        <Button type="button" variant="default" onClick={onClose}>
          Close
        </Button>
      )}
      {active && (
        <Button type="button" rightSection={<ExternalLink size={15} />} onClick={openSearchVisibility}>
          Open Search visibility
        </Button>
      )}
    </Group>
  );

  return (
    <IntegrationStudio
      opened={opened}
      onClose={onClose}
      brand="search-console"
      title="Google Search Console"
      docsUrl={appGuideUrl("search-console")}
      subtitle="Search data for your websites"
      badge={
        active ? (
          <Badge color="teal" variant="light" size="sm">
            Connected
          </Badge>
        ) : (
          <Badge color="gray" variant="light" size="sm">
            Not connected
          </Badge>
        )
      }
      aside={<Aside />}
      footer={footer}
    >
      {status && <Body workspaceId={workspaceId} status={status} canManage={canManage} />}
    </IntegrationStudio>
  );
}
