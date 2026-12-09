import { Button, Text } from "@mantine/core";
import type { ConnectedApp } from "@/features/connectors/lib/connectorApi";
import { timeAgo } from "@/shared/lib/format";
import classes from "./AiToolsDialog.module.css";

interface Props {
  app: ConnectedApp;
  busy: boolean;
  onDisconnect: () => void;
}

export function ConnectionRow({ app, busy, onDisconnect }: Props) {
  return (
    <div className={classes.row}>
      <div className={classes.rowText}>
        <Text size="sm" fw={600} truncate>
          {app.clientName}
        </Text>
        <Text size="xs" c="dimmed">
          {app.workspaceName || "Workspace"} · connected {timeAgo(app.connectedAt)}
          {app.lastUsedAt ? ` · used ${timeAgo(app.lastUsedAt)}` : " · not used yet"}
        </Text>
      </div>
      <Button variant="subtle" color="red" size="xs" loading={busy} onClick={onDisconnect}>
        Disconnect
      </Button>
    </div>
  );
}
