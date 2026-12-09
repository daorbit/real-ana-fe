import { Fragment } from "react";
import { UnstyledButton } from "@mantine/core";
import { Check } from "lucide-react";
import type { AssistantItem } from "../../hooks/useAiAssistants";
import { ASSISTANT_GROUPS, type AssistantId } from "../../lib/aiAssistants";
import { BrandMark } from "../logos/BrandMarks";
import classes from "./AiToolsDialog.module.css";

interface Props {
  items: AssistantItem[];
  activeId: AssistantId;
  onSelect: (id: AssistantId) => void;
}

export function AiToolsNav({ items, activeId, onSelect }: Props) {
  return (
    <nav className={classes.nav} aria-label="AI tools">
      {ASSISTANT_GROUPS.map((group) => {
        const groupItems = items.filter((item) => item.info.group === group.id);
        if (!groupItems.length) return null;
        return (
          <Fragment key={group.id}>
            <div className={classes.navLabel}>{group.label}</div>
            {groupItems.map(({ info, connections }) => (
              <UnstyledButton
                key={info.id}
                className={classes.navItem}
                data-active={info.id === activeId || undefined}
                aria-current={info.id === activeId ? "true" : undefined}
                onClick={() => onSelect(info.id)}
              >
                <BrandMark id={info.id} size={30} />
                <span className={classes.navText}>
                  <span className={classes.navName}>{info.name}</span>
                  <span className={classes.navSurface}>{info.surface}</span>
                </span>
                {connections.length > 0 && <Check size={15} className={classes.navCheck} aria-label="Connected" />}
              </UnstyledButton>
            ))}
          </Fragment>
        );
      })}
    </nav>
  );
}
