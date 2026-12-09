import type { ReactNode } from "react";
import { CircleCheck } from "lucide-react";
import type { ConnectedApp } from "@/features/connectors/lib/connectorApi";
import { timeAgo } from "@/shared/lib/format";
import { Bricks } from "@/shared/ui/Bricks";
import { CodeBlock } from "@/shared/ui/CodeBlock";
import type { AssistantItem } from "../../hooks/useAiAssistants";
import { SecureNote } from "../studio/StudioParts";
import { AiToolHeader } from "./AiToolHeader";
import { ConnectionRow } from "./ConnectionRow";
import { McpUrlField } from "./McpUrlField";
import { PromptList } from "./PromptList";
import classes from "./AiToolsDialog.module.css";

interface Props {
  item: AssistantItem;
  workspaceName: string;
  loading: boolean;
  revokingId: string | null;
  onDisconnect: (app: ConnectedApp) => void;
}

function Section({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <section className={classes.section}>
      <div className={classes.sectionLabel}>{label}</div>
      {children}
      {note && <div className={classes.sectionNote}>{note}</div>}
    </section>
  );
}

function lastUsed(connections: ConnectedApp[]): string | undefined {
  return connections
    .map((c) => c.lastUsedAt)
    .filter((value): value is string => Boolean(value))
    .sort()
    .at(-1);
}

function ConnectedBanner({ name, workspace, connections }: { name: string; workspace: string; connections: ConnectedApp[] }) {
  const used = lastUsed(connections);
  const target = connections.some((c) => c.workspaceId === null) ? "all your workspaces" : workspace;
  return (
    <div className={classes.connected} role="status">
      <CircleCheck size={18} className={classes.connectedIcon} />
      <span>
        {name} is connected to {target}. {used ? `Last used ${timeAgo(used)}.` : "Not used yet."}
      </span>
    </div>
  );
}

function ConnectionList({ apps, revokingId, onDisconnect }: Pick<Props, "revokingId" | "onDisconnect"> & { apps: ConnectedApp[] }) {
  return (
    <div className={classes.rows}>
      {apps.map((app) => (
        <ConnectionRow key={app.id} app={app} busy={revokingId === app.id} onDisconnect={() => onDisconnect(app)} />
      ))}
    </div>
  );
}

export function AiToolPanel({ item, workspaceName, loading, revokingId, onDisconnect }: Props) {
  const { info, mcpUrl, connections, elsewhere } = item;
  const workspace = workspaceName || "this workspace";
  const ready = !loading && Boolean(mcpUrl);

  return (
    <div className={classes.panel}>
      <AiToolHeader info={info} mcpUrl={ready ? mcpUrl : ""} />

      {connections.length > 0 && <ConnectedBanner name={info.name} workspace={workspace} connections={connections} />}

      <Section label="MCP server URL" note="One URL for all your workspaces. You choose which ones when you sign in.">
        {ready ? <McpUrlField url={mcpUrl} /> : <Bricks rows={[{ height: 40 }]} />}
      </Section>

      {info.setup && ready && (
        <Section label={info.setup.label}>
          <CodeBlock code={info.setup.snippet(mcpUrl)} filename={info.setup.file} />
        </Section>
      )}

      <Section label="Setup" note={info.note}>
        <ol className={classes.steps}>
          {info.steps.map((step, index) => (
            <li key={step}>
              <span className={classes.stepNo}>{index + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
        <div className={classes.secure}>
          <SecureNote>
            When you connect, {info.name} asks you to sign in to Quantalog. It only sees the workspaces you approve, can
            add and update tasks and notes, and can't delete anything.
          </SecureNote>
        </div>
      </Section>

      {connections.length > 0 && (
        <Section label="Your connections">
          <ConnectionList apps={connections} revokingId={revokingId} onDisconnect={onDisconnect} />
        </Section>
      )}

      {elsewhere.length > 0 && (
        <Section label="Connected to other workspaces" note={`These read one other workspace only. Connect again with the URL above and choose All workspaces to include ${workspace}.`}>
          <ConnectionList apps={elsewhere} revokingId={revokingId} onDisconnect={onDisconnect} />
        </Section>
      )}

      <Section label="Try asking">
        <PromptList />
      </Section>
    </div>
  );
}
