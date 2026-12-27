import { Button } from "@mantine/core";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import s from "./Onboarding.module.css";

type Props = {
  onBack?: () => void;
  backLabel?: string;
  onSubmit?: () => void;
  href?: string;
  loading?: boolean;
  label?: string;
};

export function StepFooter({ onBack, backLabel, onSubmit, href, loading, label = "Continue" }: Props) {
  const primary = { className: `auth-btn ${s.actionsPrimary}`, size: "sm" };

  return (
    <div className={s.actions}>
      {onBack ? (
        <Button
          className={`auth-btn ${s.actionsBack}`}
          data-keep={backLabel ? true : undefined}
          size="sm"
          variant="subtle"
          color="gray"
          leftSection={backLabel ? undefined : <ArrowLeft size={14} />}
          onClick={onBack}
        >
          {backLabel ?? "Back"}
        </Button>
      ) : (
        <span className={s.actionsBack} />
      )}
      {href && (
        <Button
          {...primary}
          component="a"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          rightSection={<ExternalLink size={15} />}
        >
          {label}
        </Button>
      )}
      {onSubmit && (
        <Button {...primary} loading={loading} onClick={onSubmit} rightSection={<ArrowRight size={15} />}>
          {label}
        </Button>
      )}
    </div>
  );
}
