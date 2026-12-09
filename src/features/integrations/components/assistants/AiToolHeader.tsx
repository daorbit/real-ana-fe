import { Button } from "@mantine/core";
import { ArrowUpRight, Download } from "lucide-react";
import type { AssistantInfo } from "../../lib/aiAssistants";
import { BrandMark } from "../logos/BrandMarks";
import classes from "./AiToolsDialog.module.css";

export function AiToolHeader({ info, mcpUrl }: { info: AssistantInfo; mcpUrl: string }) {
  const action =
    info.installUrl && mcpUrl ? (
      <Button component="a" href={info.installUrl(mcpUrl)} leftSection={<Download size={15} />}>
        {info.installLabel}
      </Button>
    ) : info.connectorsUrl ? (
      <Button
        component="a"
        href={info.connectorsUrl}
        target="_blank"
        rel="noreferrer"
        variant="default"
        rightSection={<ArrowUpRight size={15} />}
      >
        {info.connectorsLabel}
      </Button>
    ) : null;

  return (
    <div className={classes.panelHead}>
      <BrandMark id={info.id} size={44} />
      <div className={classes.panelTitle}>
        <div className={classes.panelName}>{info.name}</div>
        <div className={classes.panelSurface}>{info.surface}</div>
      </div>
      {action}
    </div>
  );
}
