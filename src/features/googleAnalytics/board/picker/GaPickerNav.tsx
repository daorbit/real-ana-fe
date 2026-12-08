import { UnstyledButton } from "@mantine/core";
import { GA_CATALOG_GROUPS, type GaCatalogGroup, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export type GaPickerGroup = GaCatalogGroup | "All";

const GROUPS: GaPickerGroup[] = ["All", ...GA_CATALOG_GROUPS];

function countFor(items: GaCatalogItem[], group: GaPickerGroup): number {
  return group === "All" ? items.length : items.filter((i) => i.group === group).length;
}

export function GaPickerNav({
  items,
  value,
  onChange,
}: {
  items: GaCatalogItem[];
  value: GaPickerGroup;
  onChange: (group: GaPickerGroup) => void;
}) {
  return (
    <nav className={classes.nav} aria-label="Widget categories">
      {GROUPS.map((group) => (
        <UnstyledButton
          key={group}
          className={classes.navItem}
          data-active={group === value || undefined}
          aria-current={group === value ? "true" : undefined}
          onClick={() => onChange(group)}
        >
          <span>{group}</span>
          <span className={classes.navCount}>{countFor(items, group)}</span>
        </UnstyledButton>
      ))}
    </nav>
  );
}
