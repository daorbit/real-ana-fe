import type { ReactNode } from "react";
import { ConnectionGroup } from "@/features/auth/components/settings/ConnectionGroup";
import { CATEGORY_HINT, CATEGORY_TITLE } from "../../lib/catalog";
import { matchesFilter, type ConnectionFilter, type Searchable } from "../../lib/filter";
import type { IntegrationCategory } from "../../types";

interface Props {
  category: IntegrationCategory;
  entry: Searchable | null;
  filter: ConnectionFilter;
  children: ReactNode;
}

export function CategoryGroup({ category, entry, filter, children }: Props) {
  if (!entry || !matchesFilter(entry, filter)) return null;
  return (
    <ConnectionGroup title={CATEGORY_TITLE[category]} hint={CATEGORY_HINT[category]}>
      {children}
    </ConnectionGroup>
  );
}
