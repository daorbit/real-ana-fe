import { useMemo, useState } from "react";
import { TextInput } from "@mantine/core";
import { CircleCheck, Search, SearchX } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { GA_CATALOG, searchCatalog, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPickerNav, type GaPickerGroup } from "@/features/googleAnalytics/board/picker/GaPickerNav";
import { GaPickerCard } from "@/features/googleAnalytics/board/picker/GaPickerCard";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export function GaPickerLibrary({ added, onPick }: { added: string; onPick: (item: GaCatalogItem) => void }) {
  const [group, setGroup] = useState<GaPickerGroup>("All");
  const [query, setQuery] = useState("");
  const available = useMemo(() => {
    const onBoard = new Set(added.split(","));
    return GA_CATALOG.filter((item) => !onBoard.has(item.id));
  }, [added]);
  const items = useMemo(() => searchCatalog(available, query, group), [available, query, group]);
  const empty = query.trim()
    ? { icon: SearchX, title: "No widgets match", description: `Nothing matches "${query.trim()}".` }
    : { icon: CircleCheck, title: "All added", description: "Every widget in this group is already on your board." };

  return (
    <div className={classes.library}>
      <GaPickerNav items={available} value={group} onChange={setGroup} />
      <div className={classes.main}>
        <TextInput
          size="sm"
          placeholder="Search widgets, like events, cities or daily visits"
          aria-label="Search widgets"
          leftSection={<Search size={15} />}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          className={classes.search}
          data-autofocus
        />
        {items.length === 0 ? (
          <EmptyState compact {...empty} />
        ) : (
          <div className={classes.grid}>
            {items.map((item) => (
              <GaPickerCard key={item.id} item={item} onPick={() => onPick(item)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
