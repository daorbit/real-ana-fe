import type { ReactNode } from "react";
import { Button, CopyButton, Text } from "@mantine/core";
import { Check, Copy, ExternalLink } from "lucide-react";
import classes from "./ServiceAccountSetup.module.css";

interface Props {
  email: string;
  steps: ReactNode[];
  showSteps: boolean;
  consoleUrl: string;
  consoleLabel: string;
}

function EmailRow({ email }: { email: string }) {
  if (!email) {
    return (
      <div className={classes.row}>
        <Text size="sm" c="dimmed">
          This server has no Google service account yet. Ask an administrator to add it.
        </Text>
      </div>
    );
  }

  return (
    <div className={classes.row}>
      <div className={classes.emailText}>
        <span className={classes.label}>Quantalog's Google email</span>
        <span className={classes.email} translate="no">
          {email}
        </span>
      </div>
      <CopyButton value={email} timeout={1500}>
        {({ copied, copy }) => (
          <Button
            size="sm"
            variant={copied ? "light" : "filled"}
            leftSection={copied ? <Check size={15} /> : <Copy size={15} />}
            onClick={copy}
            className={classes.copy}
          >
            {copied ? "Copied" : "Copy email"}
          </Button>
        )}
      </CopyButton>
    </div>
  );
}

export function ServiceAccountSetup({ email, steps, showSteps, consoleUrl, consoleLabel }: Props) {
  return (
    <div className={classes.card}>
      <EmailRow email={email} />
      {showSteps && (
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
      )}
      <div className={classes.footer}>
        <Button
          component="a"
          href={consoleUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="default"
          size="sm"
          rightSection={<ExternalLink size={14} />}
        >
          {consoleLabel}
        </Button>
      </div>
    </div>
  );
}
