import { useState } from "react";
import { ActionIcon, Button, TextInput, UnstyledButton } from "@mantine/core";
import { ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { FilterChips } from "@/shared/ui/FilterChips";
import type { GaBoardWidget } from "@/features/googleAnalytics/board/gaBoardWidgets";
import type { GaCatalogItem } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GA_TOPICS, othersIn, popularIn, searchWidgets, type GaTopic } from "@/features/googleAnalytics/board/gaTopics";
import { GaDraggableRow } from "@/features/googleAnalytics/board/side/GaDraggableRow";
import { GaLibraryRow } from "@/features/googleAnalytics/board/side/GaLibraryRow";
import classes from "@/features/googleAnalytics/board/side/gaSide.module.css";

export const GA_LIBRARY_SEARCH_ID = "ga-library-search";

const TOPIC_CHIPS = GA_TOPICS.map(({ id, short }) => ({ value: id, label: short }));

type Props = {
  widgets: GaBoardWidget[];
  draggable: boolean;
  onAdd: (item: GaCatalogItem) => void;
  onRemove: (id: string) => void;
  onBuildOwn: () => void;
  onClose?: () => void;
};

export function GaLibrary({ widgets, draggable, onAdd, onRemove, onBuildOwn, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<GaTopic>("traffic");
  const [expanded, setExpanded] = useState(false);
  const searching = query.trim().length > 0;
  const others = othersIn(topic);
  const items = searching ? searchWidgets(query) : [...popularIn(topic), ...(expanded ? others : [])];
  const Row = draggable ? GaDraggableRow : GaLibraryRow;

  return (
    <>
      <header className={classes.head}>
        <div className={classes.headRow}>
          <h2 className={classes.title}>Add widgets</h2>
          {onClose && (
            <ActionIcon variant="subtle" color="gray" aria-label="Close" onClick={onClose}>
              <X size={18} />
            </ActionIcon>
          )}
        </div>
        <TextInput
          id={GA_LIBRARY_SEARCH_ID}
          aria-label="Search widgets"
          placeholder="Search widgets"
          leftSection={<Search size={15} />}
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
        />
        {!searching && (
          <FilterChips ariaLabel="Topic" data={TOPIC_CHIPS} value={topic} onChange={(value) => setTopic(value as GaTopic)} />
        )}
      </header>
      <div className={classes.scroll}>
        <ul className={classes.rows}>
          {items.map((item) => {
            const placed = widgets.find((widget) => widget.spec.widget === item.id);
            return (
              <Row
                key={item.id}
                item={item}
                added={Boolean(placed)}
                onToggle={() => (placed ? onRemove(placed.id) : onAdd(item))}
              />
            );
          })}
        </ul>
        {searching && items.length === 0 && (
          <p className={classes.none}>No ready-made widget matches. You can build your own below.</p>
        )}
        {!searching && others.length > 0 && (
          <Button variant="subtle" size="xs" className={classes.more} onClick={() => setExpanded((value) => !value)}>
            {expanded ? "Show fewer" : `Show ${others.length} more`}
          </Button>
        )}
      </div>
      <footer className={classes.foot}>
        <UnstyledButton className={classes.build} onClick={onBuildOwn}>
          <SlidersHorizontal size={18} aria-hidden />
          <span className={classes.rowText}>
            <span className={classes.rowName}>Build your own widget</span>
            <span className={classes.rowHint}>Pick any GA4 dimensions and metrics</span>
          </span>
          <ChevronRight size={16} aria-hidden />
        </UnstyledButton>
      </footer>
    </>
  );
}
