import type { ReactNode } from "react";
import { PageHeader } from "@/shared/ui/Page";
import { DOCS_SLUGS } from "@/shared/lib/docsSlugs";

export function SearchPageHeader({ actions, bare = false }: { actions?: ReactNode; bare?: boolean }) {
  return (
    <PageHeader
      title={bare ? undefined : "Search visibility"}
      description={bare ? undefined : "How people find you on Google, straight from Search Console."}
      docsPath={DOCS_SLUGS.searchVisibility}
      actions={actions}
    />
  );
}
