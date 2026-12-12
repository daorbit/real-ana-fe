import { TextInput } from "@mantine/core";
import {
  GA_TOP_OPTIONS,
  GA_VIEW_META,
  GA_WIDTHS,
  hasTopOption,
  viewsFor,
  type GaWidgetSpec,
} from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaCatalogItem, GaSpan } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import { GaChoiceGroup } from "@/features/googleAnalytics/board/picker/GaChoiceGroup";
import classes from "@/features/googleAnalytics/board/picker/gaPicker.module.css";

type Props = { spec: GaWidgetSpec; item: GaCatalogItem; withName: boolean; onChange: (spec: GaWidgetSpec) => void };

export function GaDisplayFields({ spec, item, withName, onChange }: Props) {
  const views = viewsFor(item, spec.metric);
  return (
    <>
      {withName && (
        <TextInput
          label="Name"
          value={spec.name}
          maxLength={60}
          classNames={{ label: classes.fieldLabel }}
          onChange={(e) => onChange({ ...spec, name: e.currentTarget.value })}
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
    </>
  );
}
