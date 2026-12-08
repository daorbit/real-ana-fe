import { Button, Select, TextInput } from "@mantine/core";
import { Plus } from "lucide-react";
import { GA_METRIC_API_NAMES } from "@/features/googleAnalytics/board/gaReportCatalog";
import {
  GA_TOP_OPTIONS,
  GA_VIEW_META,
  GA_WIDTHS,
  catalogItemOf,
  hasTopOption,
  metricOptions,
  viewsFor,
  withMetric,
  type GaWidgetSpec,
} from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaChoiceGroup } from "@/features/googleAnalytics/board/picker/GaChoiceGroup";
import { GaPickerHeader } from "@/features/googleAnalytics/board/picker/GaPickerHeader";
import { GaBoardPreview } from "@/features/googleAnalytics/board/picker/GaBoardPreview";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = {
  spec: GaWidgetSpec;
  onChange: (spec: GaWidgetSpec) => void;
  onBack: () => void;
  onClose: () => void;
  onAdd: () => void;
};

function sourceText(spec: GaWidgetSpec): string {
  const item = catalogItemOf(spec);
  if (!item) return "";
  if (item.kind === "live") return `${item.keyLabel.toLowerCase()} × activeUsers (realtime)`;
  if (item.kind !== "report") return `date × ${GA_METRIC_API_NAMES[spec.metric ?? ""] ?? spec.metric}`;
  const base = `${item.dimension} × ${spec.metric}`;
  return item.where ? `${base}, where ${item.where}` : base;
}

export function GaPickerSetup({ spec, onChange, onBack, onClose, onAdd }: Props) {
  const item = catalogItemOf(spec);
  if (!item) return null;
  const metrics = metricOptions(item);
  const views = viewsFor(item, spec.metric);

  return (
    <div className={classes.shell}>
      <GaPickerHeader
        title={spec.name.trim() || item.name}
        step="Step 2 of 2 · Choose what it shows and how"
        onBack={onBack}
        onClose={onClose}
      />
      <div className={classes.setup}>
        <div className={classes.form}>
          <TextInput
            label="Name"
            value={spec.name}
            maxLength={60}
            classNames={{ label: classes.fieldLabel }}
            onChange={(e) => onChange({ ...spec, name: e.currentTarget.value })}
          />
          {metrics.length > 1 && (
            <Select
              label="Metric"
              data={metrics}
              value={spec.metric}
              allowDeselect={false}
              classNames={{ label: classes.fieldLabel }}
              onChange={(value) => value && onChange(withMetric(spec, value))}
              comboboxProps={{ withinPortal: true }}
            />
          )}
          {hasTopOption(item) && (
            <GaChoiceGroup
              label="Show"
              options={GA_TOP_OPTIONS.map((n) => ({ value: n, label: `Top ${n}` }))}
              value={spec.top}
              onChange={(top) => onChange({ ...spec, top })}
            />
          )}
          {views.length > 1 && (
            <GaChoiceGroup
              label="Chart"
              options={views.map((v) => ({ value: v, label: GA_VIEW_META[v].label }))}
              value={spec.view}
              onChange={(view) => onChange({ ...spec, view })}
            />
          )}
          <GaChoiceGroup<GaSpan>
            label="Width on the board"
            options={GA_WIDTHS.map((w) => ({ value: w.span, label: w.short, title: w.label }))}
            value={spec.span}
            onChange={(span) => onChange({ ...spec, span })}
          />
          <p className={classes.sourceNote}>
            From GA4: <b>{sourceText(spec)}</b>. Follows the board’s date range.
          </p>
        </div>
        <GaBoardPreview spec={spec} onChange={onChange} />
      </div>
      <footer className={classes.footer}>
        <span className={classes.footerNote}>Added at the end. Drag it anywhere later.</span>
        <Button variant="default" onClick={onBack}>
          Back
        </Button>
        <Button leftSection={<Plus size={16} />} onClick={onAdd}>
          Add to board
        </Button>
      </footer>
    </div>
  );
}
