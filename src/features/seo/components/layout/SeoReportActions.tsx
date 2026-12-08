import { ActionIcon, Button, Group, Tooltip } from "@mantine/core";
import { History, Printer, RefreshCw, type LucideIcon } from "lucide-react";
import layout from "./SeoLayout.module.css";

type Action = {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
};

export function SeoReportActions({
  compact,
  printHref,
  onHistory,
  onRerun,
  rerunning,
}: {
  compact: boolean;
  printHref: string;
  onHistory?: () => void;
  onRerun?: () => void;
  rerunning: boolean;
}) {
  const actions: Action[] = [
    ...(onHistory ? [{ label: "Audit history", icon: History, onClick: onHistory }] : []),
    { label: "Export report", icon: Printer, href: printHref },
    ...(onRerun ? [{ label: "Re-run audit", icon: RefreshCw, onClick: onRerun, disabled: rerunning }] : []),
  ];

  if (compact) {
    return (
      <div className={layout.footActions}>
        {actions.map(({ label, icon: Icon, onClick, href, disabled }) => (
          <Tooltip key={label} label={label} withArrow>
            {href ? (
              <ActionIcon variant="default" size={32} radius="md" component="a" href={href} target="_blank" aria-label={label}>
                <Icon size={15} />
              </ActionIcon>
            ) : (
              <ActionIcon variant="default" size={32} radius="md" onClick={onClick} disabled={disabled} aria-label={label}>
                <Icon size={15} />
              </ActionIcon>
            )}
          </Tooltip>
        ))}
      </div>
    );
  }

  return (
    <Group gap="sm">
      {actions.map(({ label, icon: Icon, onClick, href, disabled }) =>
        href ? (
          <Button key={label} variant="default" leftSection={<Icon size={15} />} component="a" href={href} target="_blank">
            {label}
          </Button>
        ) : (
          <Button key={label} variant="default" leftSection={<Icon size={15} />} onClick={onClick} disabled={disabled}>
            {label}
          </Button>
        ),
      )}
    </Group>
  );
}
