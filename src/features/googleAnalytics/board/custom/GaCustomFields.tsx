import { Button, MultiSelect } from "@mantine/core";
import { RotateCw } from "lucide-react";
import { useGaBoard } from "@/features/googleAnalytics/board/GaBoardContext";
import { GaChoiceGroup } from "@/features/googleAnalytics/board/form/GaChoiceGroup";
import { GaFormSection } from "@/features/googleAnalytics/board/form/GaFormSection";
import { GaCustomFilters } from "@/features/googleAnalytics/board/custom/GaCustomFilters";
import { GaCustomStarters } from "@/features/googleAnalytics/board/custom/GaCustomStarters";
import { useGaFieldOptions } from "@/features/googleAnalytics/board/custom/useGaFieldOptions";
import { applyStarter } from "@/features/googleAnalytics/board/custom/gaStarterReports";
import { GA_COMBO_PROPS, GA_MULTI_CLASSES } from "@/features/googleAnalytics/board/custom/gaCustomCombobox";
import {
  GA_CUSTOM_LIMITS,
  isDateReport,
  withDimensions,
  type GaCustomReport,
  type GaCustomSort,
  type GaField,
} from "@/features/googleAnalytics/lib/gaCustomReport";
import customClasses from "@/features/googleAnalytics/board/custom/gaCustom.module.css";

const SORTS: { value: GaCustomSort; label: string }[] = [
  { value: "metric", label: "Highest first" },
  { value: "dimension", label: "A to Z" },
];

function pick(ids: string[], current: GaField[], known: Map<string, GaField>): GaField[] {
  return ids.map((id) => current.find((f) => f.id === id) ?? known.get(id) ?? { id, label: id });
}

export function GaCustomFields({ report, onChange }: { report: GaCustomReport; onChange: (report: GaCustomReport) => void }) {
  const { source } = useGaBoard();
  const fields = useGaFieldOptions(source.workspaceId);
  const blank = report.dimensions.length === 0 && report.metrics.length === 0;

  return (
    <>
      {blank && (
        <GaCustomStarters onPick={(starter) => onChange(applyStarter(report, starter, fields.dimensionById, fields.metricById))} />
      )}
      <GaFormSection title="Dimensions" hint={`What each row is, like a page or a country. Up to ${GA_CUSTOM_LIMITS.dimensions}.`}>
        <MultiSelect
          aria-label="Dimensions"
          data={fields.dimensionGroups}
          value={report.dimensions.map((d) => d.id)}
          onChange={(ids) => onChange(withDimensions(report, pick(ids, report.dimensions, fields.dimensionById)))}
          maxValues={GA_CUSTOM_LIMITS.dimensions}
          placeholder={fields.loading ? "Loading your GA4 fields…" : report.dimensions.length ? undefined : "Search dimensions"}
          searchable
          limit={120}
          disabled={fields.loading}
          nothingFoundMessage="No GA4 dimension matches"
          classNames={GA_MULTI_CLASSES}
          comboboxProps={GA_COMBO_PROPS}
        />
      </GaFormSection>
      <GaFormSection title="Metrics" hint={`What to count for each row. Up to ${GA_CUSTOM_LIMITS.metrics}; the first one leads the chart.`}>
        <MultiSelect
          aria-label="Metrics"
          data={fields.metricGroups}
          value={report.metrics.map((m) => m.id)}
          onChange={(ids) => onChange({ ...report, metrics: pick(ids, report.metrics, fields.metricById) })}
          maxValues={GA_CUSTOM_LIMITS.metrics}
          placeholder={fields.loading ? "Loading your GA4 fields…" : report.metrics.length ? undefined : "Search metrics"}
          searchable
          limit={120}
          disabled={fields.loading}
          nothingFoundMessage="No GA4 metric matches"
          classNames={GA_MULTI_CLASSES}
          comboboxProps={GA_COMBO_PROPS}
        />
        {!blank && !isDateReport(report) && (
          <GaChoiceGroup<GaCustomSort>
            label="Sort rows"
            options={SORTS}
            value={report.sort}
            onChange={(sort) => onChange({ ...report, sort })}
          />
        )}
      </GaFormSection>
      {fields.failed && (
        <Button
          size="xs"
          variant="default"
          leftSection={<RotateCw size={14} />}
          onClick={() => void fields.retry()}
          className={customClasses.inlineButton}
        >
          Load GA4 fields again
        </Button>
      )}
      <GaFormSection title="Filter" hint="Optional. Keep only the rows you care about.">
        <GaCustomFilters
          filters={report.filters}
          groups={fields.dimensionGroups}
          known={fields.dimensionById}
          onChange={(filters) => onChange({ ...report, filters })}
        />
      </GaFormSection>
    </>
  );
}
