import type { ReactNode } from "react";
import { ActionIcon, Group, Title, Tooltip } from "@mantine/core";
import { HelpCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { RefreshButton } from "@/shared/ui/Refresh";
import { DocsButton } from "@/shared/ui/DocsButton";
import { ActivityBellIcon } from "@/features/activity/ActivityBell";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import { useRegisterHeaderHelp } from "@/shared/lib/headerHelp";
import classes from "./AnalyticsLayout.module.css";

export function AnalyticsHeader({
  subtitle,
  onRefresh,
  refreshing,
  lastUpdated,
  exportMenu,
  onHelp,
  hidden,
}: {
  subtitle: ReactNode;
  onRefresh: () => void;
  refreshing: boolean;
  lastUpdated: Date | null;
  exportMenu: ReactNode;
  onHelp: () => void;
  hidden?: boolean;
}) {
  const { t } = useTranslation();
  useRegisterHeaderHelp(onHelp);

  if (hidden) return null;

  return (
    <header className={classes.header}>
      <div className={classes.headerText}>
        <Title order={1}>{t("analytics.title")}</Title>
        <div className={classes.subtitle}>{subtitle}</div>
      </div>

      <div className={`${classes.actions} an-toolbar-btns`}>
        <RefreshButton onRefresh={onRefresh} refreshing={refreshing} lastUpdated={lastUpdated} />
        {exportMenu}
        <Tooltip label={t("analytics.helpTooltip")} withArrow>
          <ActionIcon variant="default" size="lg" onClick={onHelp} aria-label={t("analytics.help")} className="page-help-button">
            <HelpCircle size={17} />
          </ActionIcon>
        </Tooltip>
        <Group gap="sm" wrap="nowrap" visibleFrom="sm">
          <DocsButton path={DOCS_SLUGS.overview} />
          <ActivityBellIcon />
        </Group>
      </div>
    </header>
  );
}
