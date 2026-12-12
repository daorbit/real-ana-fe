import { ActionIcon, Button, Select, TextInput } from "@mantine/core";
import { Plus, X } from "lucide-react";
import type { GaFieldGroup } from "@/features/googleAnalytics/board/custom/useGaFieldOptions";
import {
  GA_CUSTOM_LIMITS,
  GA_FILTER_OPS,
  type GaCustomFilter,
  type GaField,
  type GaFilterOp,
} from "@/features/googleAnalytics/lib/gaCustomReport";
import classes from "@/features/googleAnalytics/board/custom/gaCustom.module.css";
import {
  GA_COMBO_PROPS,
  GA_INPUT_CLASSES,
  GA_SELECT_CLASSES,
} from "@/features/googleAnalytics/board/custom/gaCustomCombobox";

type Props = {
  filters: GaCustomFilter[];
  groups: GaFieldGroup[];
  known: Map<string, GaField>;
  onChange: (filters: GaCustomFilter[]) => void;
};

const NEW_FILTER: GaCustomFilter = { field: null, op: "has", value: "" };

export function GaCustomFilters({ filters, groups, known, onChange }: Props) {
  const update = (index: number, patch: Partial<GaCustomFilter>) =>
    onChange(filters.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  const remove = (index: number) => onChange(filters.filter((_, i) => i !== index));

  return (
    <div className={classes.filters}>
      {filters.map((filter, index) => (
        <div key={index} className={classes.filterRow}>
          <Select
            className={classes.filterField}
            aria-label="Dimension to filter"
            placeholder="Dimension"
            data={groups}
            value={filter.field?.id ?? null}
            onChange={(id) => update(index, { field: id ? (known.get(id) ?? { id, label: id }) : null })}
            searchable
            limit={120}
            nothingFoundMessage="No GA4 dimension matches"
            classNames={GA_SELECT_CLASSES}
            comboboxProps={GA_COMBO_PROPS}
          />
          <Select
            className={classes.filterOp}
            aria-label="Condition"
            data={GA_FILTER_OPS}
            value={filter.op}
            allowDeselect={false}
            onChange={(op) => op && update(index, { op: op as GaFilterOp })}
            classNames={GA_SELECT_CLASSES}
            comboboxProps={GA_COMBO_PROPS}
          />
          <TextInput
            className={classes.filterValue}
            aria-label="Value"
            placeholder="Value"
            value={filter.value}
            maxLength={GA_CUSTOM_LIMITS.value}
            onChange={(e) => update(index, { value: e.currentTarget.value })}
            classNames={GA_INPUT_CLASSES}
          />
          <ActionIcon
            className={`${classes.filterRemove} ${classes.remove}`}
            variant="subtle"
            aria-label="Remove filter"
            onClick={() => remove(index)}
          >
            <X size={15} />
          </ActionIcon>
        </div>
      ))}
      {filters.length < GA_CUSTOM_LIMITS.filters && (
        <Button
          size="xs"
          variant="default"
          leftSection={<Plus size={14} />}
          className={classes.inlineButton}
          onClick={() => onChange([...filters, NEW_FILTER])}
        >
          {filters.length ? "Add another filter" : "Add a filter"}
        </Button>
      )}
    </div>
  );
}
