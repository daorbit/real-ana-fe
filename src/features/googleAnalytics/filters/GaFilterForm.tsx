import { useMemo, useState } from "react";
import { Button, Select, TextInput } from "@mantine/core";
import { GA_COMMON_FILTERS } from "@/features/googleAnalytics/filters/gaFilterDimensions";
import { useGaFieldOptions } from "@/features/googleAnalytics/board/custom/useGaFieldOptions";
import type { GaBoardFilter } from "@/features/googleAnalytics/filters/useGaBoardFilters";
import { GA_CUSTOM_LIMITS, GA_FILTER_OPS, type GaFilterOp } from "@/features/googleAnalytics/lib/gaCustomReport";
import classes from "@/features/googleAnalytics/filters/gaFilters.module.css";

const COMMON_GROUP = { group: "Common", items: GA_COMMON_FILTERS.map((f) => ({ value: f.id, label: f.label })) };
const COMMON_IDS = new Set(GA_COMMON_FILTERS.map((f) => f.id));

export function GaFilterForm({ workspaceId, onApply }: { workspaceId: string; onApply: (filter: GaBoardFilter) => void }) {
  const fields = useGaFieldOptions(workspaceId);
  const [fieldId, setFieldId] = useState<string | null>("country");
  const [op, setOp] = useState<GaFilterOp>("eq");
  const [value, setValue] = useState("");

  const data = useMemo(
    () => [
      COMMON_GROUP,
      ...fields.dimensionGroups
        .map((g) => ({ ...g, items: g.items.filter((item) => !COMMON_IDS.has(item.value)) }))
        .filter((g) => g.items.length > 0),
    ],
    [fields.dimensionGroups],
  );

  const field = fieldId
    ? (GA_COMMON_FILTERS.find((f) => f.id === fieldId) ?? fields.dimensionById.get(fieldId) ?? { id: fieldId, label: fieldId })
    : null;
  const ready = Boolean(field && value.trim());

  const apply = () => {
    if (!field || !value.trim()) return;
    onApply({ field: { id: field.id, label: field.label }, op, value: value.trim() });
  };

  return (
    <form
      className={classes.form}
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <Select
        label="Show only visits where"
        data={data}
        value={fieldId}
        onChange={setFieldId}
        searchable
        limit={120}
        nothingFoundMessage="No GA4 dimension matches"
        comboboxProps={{ withinPortal: false }}
      />
      <div className={classes.formRow}>
        <Select
          aria-label="Condition"
          data={GA_FILTER_OPS}
          value={op}
          allowDeselect={false}
          onChange={(next) => next && setOp(next as GaFilterOp)}
          comboboxProps={{ withinPortal: false }}
        />
        <TextInput
          aria-label="Value"
          placeholder="e.g. India"
          value={value}
          maxLength={GA_CUSTOM_LIMITS.value}
          onChange={(e) => setValue(e.currentTarget.value)}
          data-autofocus
        />
      </div>
      <Button type="submit" disabled={!ready}>
        Apply filter
      </Button>
    </form>
  );
}
