import { ActionIcon, CopyButton, TextInput, Tooltip } from "@mantine/core";
import { Check, Copy } from "lucide-react";
import classes from "./CopyField.module.css";

export function CopyField({ value, label, ariaLabel }: { value: string; label?: string; ariaLabel: string }) {
  return (
    <TextInput
      readOnly
      value={value}
      label={label}
      aria-label={ariaLabel}
      translate="no"
      classNames={{ input: classes.input }}
      onFocus={(event) => event.currentTarget.select()}
      rightSection={
        <CopyButton value={value} timeout={1500}>
          {({ copied, copy }) => (
            <Tooltip label={copied ? "Copied" : "Copy"} withArrow>
              <ActionIcon variant="subtle" color={copied ? "teal" : "gray"} onClick={copy} aria-label={`Copy ${ariaLabel}`}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </ActionIcon>
            </Tooltip>
          )}
        </CopyButton>
      }
    />
  );
}
