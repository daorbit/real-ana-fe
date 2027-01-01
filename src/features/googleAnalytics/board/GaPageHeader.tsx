import type { ReactNode } from "react";
import { PageHeader } from "@/shared/ui/Page";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

export function GaPageHeader({ description, actions }: { description?: string; actions?: ReactNode }) {
  return (
    <PageHeader
      title={
        <span className={classes.pageTitle}>
          <img src="/brands/google-analytics.svg" alt="" width={26} height={26} />
          Google Analytics
        </span>
      }
      description={description}
      docsPath={DOCS_SLUGS.googleAnalytics}
      actions={actions}
      tight
    />
  );
}
