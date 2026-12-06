import { useMemo, useState } from "react";
import { TextInput } from "@mantine/core";
import { Search, SearchX } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { searchCatalog, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPickerNav, type GaPickerGroup } from "@/features/googleAnalytics/board/picker/GaPickerNav";
import { GaPickerCard } from "@/features/googleAnalytics/board/picker/GaPickerCard";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

export function GaPickerLibrary({ onPick }: { onPick: (item: GaCatalogItem) => void }) {
  const [group, setGroup] = useState<GaPickerGroup>("All");
  const [query, setQuery] = useState("");
  const items = useMemo(() => searchCatalog(query, group), [query, group]);

  return (
    <div className={classes.library}>
      <GaPickerNav value={group} onChange={setGroup} />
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
          <EmptyState compact icon={SearchX} title="No widgets match" description={`Nothing matches "${query.trim()}".`} />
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
