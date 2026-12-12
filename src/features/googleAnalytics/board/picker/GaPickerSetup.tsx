import { Button, Select, TextInput } from "@mantine/core";
import { Check, Plus } from "lucide-react";
import { GA_METRIC_API_NAMES } from "@/features/googleAnalytics/board/gaReportCatalog";
import { catalogItemOf, metricOptions, withMetric, type GaWidgetSpec } from "@/features/googleAnalytics/board/gaWidgetSpec";
import { GaCustomFields } from "@/features/googleAnalytics/board/custom/GaCustomFields";
import { customReportSource } from "@/features/googleAnalytics/board/custom/gaStarterReports";
import { withCustomNamed } from "@/features/googleAnalytics/board/custom/gaCustomSpec";
import type { GaJoinedSource } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaDisplayFields } from "@/features/googleAnalytics/board/picker/GaDisplayFields";
import { GaFormSection } from "@/features/googleAnalytics/board/picker/GaFormSection";
import { GaPickerHeader } from "@/features/googleAnalytics/board/picker/GaPickerHeader";
import { GaBoardPreview } from "@/features/googleAnalytics/board/picker/GaBoardPreview";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = {
  spec: GaWidgetSpec;
  editing: boolean;
  onChange: (spec: GaWidgetSpec) => void;
  onBack: () => void;
  onClose: () => void;
  onAdd: () => void;
};

const JOINED_WITH: Record<GaJoinedSource, string> = {
  revenueSources: "Quantalog leads and revenue by source",
  revenuePages: "Quantalog leads and revenue by landing page",
  searchPages: "Search Console clicks by page",
};

function sourceText(spec: GaWidgetSpec): string {
  const item = catalogItemOf(spec);
  if (!item) return "";
  if (item.custom) {
    const base = customReportSource(spec.custom);
    return item.where ? `${base}, where ${item.where}` : base;
  }
  if (item.kind === "live") return `${item.keyLabel.toLowerCase()} × activeUsers (realtime)`;
  if (item.kind === "joined") return `${item.dimension} × sessions, joined with ${JOINED_WITH[item.joined ?? "revenueSources"]}`;
  if (item.kind !== "report") return `date × ${GA_METRIC_API_NAMES[spec.metric ?? ""] ?? spec.metric}`;
  const base = `${item.dimension} × ${spec.metric}`;
  return item.where ? `${base}, where ${item.where}` : base;
}

function footerNote(editing: boolean, ready: boolean): string {
  if (!ready) return "Pick rows and numbers to see the report.";
  return editing ? "Changes apply to this widget only." : "Added at the end. Drag it anywhere later.";
}

export function GaPickerSetup({ spec, editing, onChange, onBack, onClose, onAdd }: Props) {
  const item = catalogItemOf(spec);
  if (!item) return null;
  const metrics = metricOptions(item);
  const ready = !item.custom || Boolean(item.report);

  return (
    <div className={classes.shell}>
      <GaPickerHeader
        title={spec.name.trim() || item.name}
        step={editing ? "Change what this widget shows" : "Step 2 of 2 · Choose what it shows and how"}
        onBack={onBack}
        onClose={onClose}
      />
      <div className={classes.setup}>
        <div className={classes.form} data-sections={spec.custom ? true : undefined}>
          {spec.custom ? (
            <>
              <GaCustomFields report={spec.custom} onChange={(custom) => onChange(withCustomNamed(spec, custom))} />
              <GaFormSection title="Display">
                <GaDisplayFields spec={spec} item={item} withName onChange={onChange} />
              </GaFormSection>
            </>
          ) : (
            <>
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
              <GaDisplayFields spec={spec} item={item} withName={false} onChange={onChange} />
            </>
          )}
          <p className={classes.sourceNote}>
            From GA4: <b>{sourceText(spec)}</b>. Follows the board’s date range.
          </p>
        </div>
        <GaBoardPreview spec={spec} onChange={onChange} />
      </div>
      <footer className={classes.footer}>
        <span className={classes.footerNote}>{footerNote(editing, ready)}</span>
        <Button variant="default" onClick={onBack}>
          {editing ? "Cancel" : "Back"}
        </Button>
        <Button leftSection={editing ? <Check size={16} /> : <Plus size={16} />} onClick={onAdd} disabled={!ready}>
          {editing ? "Save changes" : "Add to board"}
        </Button>
      </footer>
    </div>
  );
}
