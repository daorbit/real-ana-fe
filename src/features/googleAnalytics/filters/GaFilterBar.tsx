import { useState } from "react";
import { Button, Popover, UnstyledButton } from "@mantine/core";
import { ListFilter, Plus, X } from "lucide-react";
import { GaFilterForm } from "@/features/googleAnalytics/filters/GaFilterForm";
import { GA_BOARD_FILTER_LIMIT, type GaBoardFilter } from "@/features/googleAnalytics/filters/useGaBoardFilters";
import { describeFilter } from "@/features/googleAnalytics/lib/gaCustomReport";
import classes from "@/features/googleAnalytics/filters/gaFilters.module.css";

type Props = {
  workspaceId: string;
  filters: GaBoardFilter[];
  onAdd: (filter: GaBoardFilter) => void;
  onRemove: (index: number) => void;
  onClear: () => void;
};

export function GaFilterBar({ workspaceId, filters, onAdd, onRemove, onClear }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className={classes.bar} role="toolbar" aria-label="Filters">
      <span className={classes.barLabel}>
        <ListFilter size={15} aria-hidden />
        {filters.length ? "Filtered by" : "All visits"}
      </span>
      {filters.map((filter, index) => (
        <span key={`${filter.field.id}-${index}`} className={classes.chip}>
          <span className={classes.chipText}>{describeFilter(filter)}</span>
          <UnstyledButton className={classes.chipRemove} aria-label={`Remove ${describeFilter(filter)}`} onClick={() => onRemove(index)}>
            <X size={13} />
          </UnstyledButton>
        </span>
      ))}
      {filters.length < GA_BOARD_FILTER_LIMIT && (
        <Popover opened={open} onChange={setOpen} position="bottom-start" width={340} radius="md" shadow="none" trapFocus withinPortal>
          <Popover.Target>
            <Button size="xs" variant="default" leftSection={<Plus size={14} />} onClick={() => setOpen((v) => !v)}>
              Add filter
            </Button>
          </Popover.Target>
          <Popover.Dropdown className={classes.popover}>
            <GaFilterForm
              workspaceId={workspaceId}
              onApply={(filter) => {
                onAdd(filter);
                setOpen(false);
              }}
            />
          </Popover.Dropdown>
        </Popover>
      )}
      {filters.length > 0 && (
        <Button size="xs" variant="subtle" color="gray" onClick={onClear}>
          Clear all
        </Button>
      )}
      {filters.length > 0 && <span className={classes.barNote}>Realtime widgets always show every visit.</span>}
    </div>
  );
}
