import { Button, CopyButton } from "@mantine/core";
import { Check, Copy, Link2 } from "lucide-react";
import classes from "./AiToolsDialog.module.css";

export function McpUrlField({ url }: { url: string }) {
  return (
    <div className={classes.urlRow}>
      <div className={classes.urlField}>
        <Link2 size={15} />
        <span className={classes.urlText} translate="no">
          {url}
        </span>
      </div>
      <CopyButton value={url} timeout={1500}>
        {({ copied, copy }) => (
          <Button onClick={copy} leftSection={copied ? <Check size={15} /> : <Copy size={15} />}>
            {copied ? "Copied" : "Copy URL"}
          </Button>
        )}
      </CopyButton>
    </div>
  );
}
