import { useMemo, useState } from "react";
import { Button, TextInput } from "@mantine/core";
import { Search, SearchX } from "lucide-react";
import { EmptyState } from "@/shared/ui/EmptyState";
import { GA_CATALOG, searchCatalog, type GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaPickerHeader } from "@/features/googleAnalytics/board/picker/GaPickerHeader";
import { GaPickerNav, type GaPickerGroup } from "@/features/googleAnalytics/board/picker/GaPickerNav";
import { GaPickerCard } from "@/features/googleAnalytics/board/picker/GaPickerCard";
import { boardLine } from "@/features/googleAnalytics/board/picker/gaPickerCopy";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = {
  added: string;
  boardCount: number;
  onPick: (item: GaCatalogItem) => void;
  onBack: () => void;
  onClose: () => void;
};

export function GaPickerLibrary({ added, boardCount, onPick, onBack, onClose }: Props) {
  const [group, setGroup] = useState<GaPickerGroup>("All");
  const [query, setQuery] = useState("");
  const onBoard = useMemo(() => new Set(added.split(",").filter(Boolean)), [added]);
  const items = useMemo(() => searchCatalog(GA_CATALOG, query, group), [query, group]);

  return (
    <div className={classes.shell}>
      <GaPickerHeader
        title="All widgets"
        step="Step 1 of 2 · Pick one widget to set up"
        backLabel="Back to questions"
        onBack={onBack}
        onClose={onClose}
      >
        <TextInput
          placeholder="Search widgets, like events, cities or daily visits"
          aria-label="Search widgets"
          leftSection={<Search size={15} />}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          className={classes.search}
          data-autofocus
        />
      </GaPickerHeader>
      <div className={classes.library}>
        <GaPickerNav items={GA_CATALOG} value={group} onChange={setGroup} />
        <div className={classes.main}>
          {items.length === 0 ? (
            <EmptyState compact icon={SearchX} title="No widgets match" description={`Nothing matches "${query.trim()}".`} />
          ) : (
            <>
              <span className={classes.groupLabel}>{group === "All" ? "All widgets" : group}</span>
              <div className={classes.grid}>
                {items.map((item) => (
                  <GaPickerCard key={item.id} item={item} added={!item.custom && onBoard.has(item.id)} onPick={() => onPick(item)} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
      <footer className={classes.footer}>
        <span className={classes.footerNote}>{boardLine(boardCount)}</span>
        <span className={classes.footerHint}>Pick a card to set it up</span>
        <Button variant="default" onClick={onClose}>
          Cancel
        </Button>
      </footer>
    </div>
  );
}
