import type { ReactNode } from "react";
import { Group, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { RefreshButton } from "@/shared/ui/Refresh";
import { DocsButton, useRegisterDocsPath } from "@/shared/ui/DocsButton";
import { ActivityBellIcon } from "@/features/activity/ActivityBell";
import type { DocsSlug } from "@/shared/lib/docsSlugs";
import classes from "./AnalyticsLayout.module.css";

export function AnalyticsHeader({
  subtitle,
  onRefresh,
  refreshing,
  lastUpdated,
  exportMenu,
  docsPath,
  hidden,
}: {
  subtitle: ReactNode;
  onRefresh: () => void;
  refreshing: boolean;
  lastUpdated: Date | null;
  exportMenu: ReactNode;
  docsPath: DocsSlug;
  hidden?: boolean;
}) {
  const { t } = useTranslation();
  useRegisterDocsPath(docsPath);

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
        <Group gap="sm" wrap="nowrap" visibleFrom="sm">
          <DocsButton path={docsPath} />
          <ActivityBellIcon />
        </Group>
      </div>
    </header>
  );
}
