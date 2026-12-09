import { ActionIcon, CopyButton, Tooltip } from "@mantine/core";
import { Check, Copy, MessageSquare } from "lucide-react";
import { ASSISTANT_PROMPTS } from "../../lib/aiAssistants";
import classes from "./AiToolsDialog.module.css";

export function PromptList() {
  return (
    <ul className={classes.prompts}>
      {ASSISTANT_PROMPTS.map((prompt) => (
        <li key={prompt} className={classes.prompt}>
          <MessageSquare size={15} className={classes.promptIcon} />
          <span className={classes.promptText}>{prompt}</span>
          <CopyButton value={prompt} timeout={1500}>
            {({ copied, copy }) => (
              <Tooltip label={copied ? "Copied" : "Copy"} withArrow>
                <ActionIcon variant="subtle" color={copied ? "teal" : "gray"} onClick={copy} aria-label="Copy prompt">
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </ActionIcon>
              </Tooltip>
            )}
          </CopyButton>
        </li>
      ))}
    </ul>
  );
}
