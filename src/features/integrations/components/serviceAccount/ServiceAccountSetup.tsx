import type { ReactNode } from "react";
import { Button, Text } from "@mantine/core";
import { ExternalLink } from "lucide-react";
import { CopyField } from "@/shared/ui/CopyField";
import classes from "./ServiceAccountSetup.module.css";

interface Props {
  email: string;
  steps: ReactNode[];
  consoleUrl: string;
  consoleLabel: string;
}

export function ServiceAccountSetup({ email, steps, consoleUrl, consoleLabel }: Props) {
  return (
    <div className={classes.setup}>
      {email ? (
        <CopyField value={email} label="Quantalog's Google email" ariaLabel="Quantalog's Google email" />
      ) : (
        <Text size="sm" c="dimmed">
          This server has no Google service account yet. Ask an administrator to add it.
        </Text>
      )}
      <ol className={classes.steps}>
        {steps.map((step, index) => (
          <li key={index} className={classes.step}>
            <span className={classes.number}>{index + 1}</span>
            <Text size="sm" className={classes.stepText}>
              {step}
            </Text>
          </li>
        ))}
      </ol>
      <Button
        component="a"
        href={consoleUrl}
        target="_blank"
        rel="noopener noreferrer"
        variant="default"
        size="xs"
        rightSection={<ExternalLink size={13} />}
        className={classes.open}
      >
        {consoleLabel}
      </Button>
    </div>
  );
}
