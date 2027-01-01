import { ActionIcon, Button, Select, TextInput } from "@mantine/core";
import { ArrowLeft, ArrowRight, SlidersHorizontal, Trash2 } from "lucide-react";
import { GaWidgetBody } from "@/features/googleAnalytics/board/GaWidgetBody";
import { GaCustomFields } from "@/features/googleAnalytics/board/custom/GaCustomFields";
import { withCustomNamed } from "@/features/googleAnalytics/board/custom/gaCustomSpec";
import { GaChoiceGroup } from "@/features/googleAnalytics/board/form/GaChoiceGroup";
import { GaFormSection } from "@/features/googleAnalytics/board/form/GaFormSection";
import { GaSizePicker } from "@/features/googleAnalytics/board/form/GaSizePicker";
import { GaViewTiles } from "@/features/googleAnalytics/board/side/GaViewTiles";
import {
  GA_TOP_OPTIONS,
  catalogItemOf,
  customSpecFrom,
  hasTopOption,
  metricOptions,
  viewsFor,
  withMetric,
  type GaWidgetSpec,
} from "@/features/googleAnalytics/board/gaWidgetSpec";
import formClasses from "@/features/googleAnalytics/board/form/gaForm.module.css";
import classes from "@/features/googleAnalytics/board/side/gaSide.module.css";

const TOP_CHOICES = GA_TOP_OPTIONS.map((n) => ({ value: n, label: `Top ${n}` }));

type Props = {
  spec: GaWidgetSpec;
  index: number;
  count: number;
  preview: boolean;
  onSpec: (spec: GaWidgetSpec, group?: string) => void;
  onMove: (index: number) => void;
  onRemove: () => void;
  onBack: () => void;
};

export function GaWidgetSettings({ spec, index, count, preview, onSpec, onMove, onRemove, onBack }: Props) {
  const item = catalogItemOf(spec);
  if (!item) return null;
  const metrics = metricOptions(item);
  const views = viewsFor(item, spec.metric);
  const ownVersion = spec.custom ? null : customSpecFrom(spec);

  return (
    <>
      <header className={classes.head}>
        <div className={classes.headRow}>
          <ActionIcon variant="subtle" className={classes.back} aria-label="Back to widgets" onClick={onBack}>
            <ArrowLeft size={18} />
          </ActionIcon>
          <h2 className={classes.title}>{spec.custom ? "Build your own widget" : "Change widget"}</h2>
        </div>
      </header>
      <div className={classes.scroll}>
        {preview && (
          <div className={classes.preview}>
            <GaWidgetBody spec={spec} />
          </div>
        )}
        <div className={classes.form}>
          {spec.custom ? (
            <GaCustomFields report={spec.custom} onChange={(custom) => onSpec(withCustomNamed(spec, custom), "custom")} />
          ) : (
            <>
              {metrics.length > 1 && (
                <Select
                  label="Count"
                  data={metrics}
                  value={spec.metric}
                  allowDeselect={false}
                  classNames={{ label: formClasses.fieldLabel }}
                  comboboxProps={{ withinPortal: true }}
                  onChange={(value) => value && onSpec(withMetric(spec, value))}
                />
              )}
              {ownVersion && (
                <Button variant="default" size="sm" leftSection={<SlidersHorizontal size={15} />} onClick={() => onSpec(ownVersion)}>
                  Pick your own dimensions and metrics
                </Button>
              )}
            </>
          )}
          {views.length > 1 && (
            <GaFormSection title="Show as">
              <GaViewTiles views={views} value={spec.view} onChange={(view) => onSpec({ ...spec, view })} />
            </GaFormSection>
          )}
          {hasTopOption(item) && (
            <GaChoiceGroup label="How many rows" options={TOP_CHOICES} value={spec.top} onChange={(top) => onSpec({ ...spec, top })} />
          )}
          <TextInput
            label="Name"
            value={spec.name}
            maxLength={60}
            classNames={{ label: formClasses.fieldLabel }}
            onChange={(e) => onSpec({ ...spec, name: e.currentTarget.value }, "name")}
          />
          <GaFormSection title="Size">
            <GaSizePicker name={spec.name} value={spec.span} onChange={(span) => onSpec({ ...spec, span })} />
          </GaFormSection>
          <GaFormSection title="Position">
            <div className={classes.position}>
              <ActionIcon variant="default" size="lg" aria-label="Move earlier" disabled={index === 0} onClick={() => onMove(index - 1)}>
                <ArrowLeft size={16} />
              </ActionIcon>
              <span className={classes.positionText} role="status">
                {index + 1} of {count}
              </span>
              <ActionIcon
                variant="default"
                size="lg"
                aria-label="Move later"
                disabled={index === count - 1}
                onClick={() => onMove(index + 1)}
              >
                <ArrowRight size={16} />
              </ActionIcon>
            </div>
          </GaFormSection>
        </div>
      </div>
      <footer className={classes.foot}>
        <Button fullWidth variant="default" leftSection={<Trash2 size={15} />} onClick={onRemove}>
          Remove widget
        </Button>
      </footer>
    </>
  );
}
