import { Link } from "react-router-dom";
import { Button, Group } from "@mantine/core";
import { BookOpen, ShieldCheck } from "lucide-react";
import { docsUrl, DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { usePermissions } from "@/features/workspace/context";
import { appsPath } from "@/features/integrations/lib/appsPath";
import { GA_APP_ID } from "@/features/googleAnalytics/gaApp";
import type { GaSource } from "@/features/googleAnalytics/widgets/useGaWidgetSource";
import { gaSetupCopy } from "@/features/googleAnalytics/setup/gaSetupCopy";
import { useGaSetupConnect } from "@/features/googleAnalytics/setup/useGaSetupConnect";
import { GaSetupSteps } from "@/features/googleAnalytics/setup/GaSetupSteps";
import { GaSetupFeatures } from "@/features/googleAnalytics/setup/GaSetupFeatures";
import classes from "@/features/googleAnalytics/setup/gaSetup.module.css";

const GA_LOGO = "/brands/google-analytics.svg";

function SetupAction({ action, label, workspaceId }: { action: string | null; label: string; workspaceId?: string }) {
  const { connect, connecting, refresh } = useGaSetupConnect(workspaceId);
  if (action === "connect") {
    return (
      <Button size="md" loading={connecting} onClick={connect}>
        {label}
      </Button>
    );
  }
  if (action === "choose") {
    return (
      <Button size="md" component={Link} to={appsPath(GA_APP_ID)}>
        {label}
      </Button>
    );
  }
  if (action === "retry") {
    return (
      <Button size="md" onClick={refresh}>
        {label}
      </Button>
    );
  }
  return null;
}

export function GaSetupScreen({ source, workspaceId }: { source: GaSource; workspaceId?: string }) {
  const { canAdmin } = usePermissions();
  const copy = gaSetupCopy(source, canAdmin);

  return (
    <div className={classes.screen}>
      <section className={classes.hero}>
        <img src={GA_LOGO} alt="" width={56} height={56} className={classes.logo} />
        <h2 className={classes.title}>{copy.title}</h2>
        <p className={classes.text}>{copy.text}</p>
        <Group gap="sm" justify="center" className={classes.actions}>
          <SetupAction action={copy.action} label={copy.actionLabel} workspaceId={workspaceId} />
          <Button
            size="md"
            variant="default"
            component="a"
            href={docsUrl(DOCS_SLUGS.googleAnalytics)}
            target="_blank"
            rel="noreferrer"
            leftSection={<BookOpen size={16} />}
          >
            How it works
          </Button>
        </Group>
      </section>

      {copy.step !== null && <GaSetupSteps current={copy.step} />}
      <GaSetupFeatures />

      <p className={classes.note}>
        <ShieldCheck size={14} />
        Read-only access. Quantalog never changes your GA4 settings, and you can disconnect at any time in Apps.
      </p>
    </div>
  );
}
