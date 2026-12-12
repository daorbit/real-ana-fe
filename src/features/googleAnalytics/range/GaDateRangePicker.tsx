import { useState } from "react";
import { Button, Popover, UnstyledButton } from "@mantine/core";
import { DatePicker } from "@mantine/dates";
import { useMediaQuery } from "@mantine/hooks";
import { CalendarDays, Check, ChevronDown } from "lucide-react";
import dayjs from "dayjs";
import {
  GA_RANGE_PRESETS,
  customRange,
  presetRange,
  rangeDates,
  rangeLabel,
  type GaDateRange,
} from "@/features/googleAnalytics/range/gaDateRange";
import classes from "@/features/googleAnalytics/range/gaDateRange.module.css";

type Draft = [string | null, string | null];

const CALENDAR_CLASSES = {
  day: classes.day,
  calendarHeaderControl: classes.calendarHeader,
  calendarHeaderLevel: classes.calendarHeader,
  weekday: classes.weekday,
};

export function GaDateRangePicker({ value, onChange }: { value: GaDateRange; onChange: (range: GaDateRange) => void }) {
  const [opened, setOpened] = useState(false);
  const phone = useMediaQuery("(max-width: 48em)") ?? false;
  const [draft, setDraft] = useState<Draft>([value.start, value.end]);

  const open = () => {
    setDraft([value.start, value.end]);
    setOpened(true);
  };
  const choose = (next: GaDateRange) => {
    onChange(next);
    setOpened(false);
  };
  const apply = () => {
    if (draft[0] && draft[1]) choose(customRange(draft[0], draft[1]));
  };
  const draftText = draft[0] && draft[1] ? rangeDates({ start: draft[0], end: draft[1] }) : "Pick an end date";

  return (
    <Popover opened={opened} onChange={setOpened} position="bottom-end" radius="md" shadow="none" trapFocus>
      <Popover.Target>
        <UnstyledButton className={classes.trigger} onClick={() => (opened ? setOpened(false) : open())} aria-haspopup="dialog">
          <CalendarDays size={15} className={classes.triggerIcon} />
          <span className={classes.triggerLabel}>{rangeLabel(value)}</span>
          {value.preset !== "custom" && <span className={classes.triggerDates}>{rangeDates(value)}</span>}
          <ChevronDown size={14} className={classes.triggerIcon} />
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown className={classes.dropdown}>
        <div className={classes.panel}>
          <nav className={classes.presets} aria-label="Date range presets">
            {GA_RANGE_PRESETS.map((preset) => {
              const active = value.preset === preset.id;
              return (
                <UnstyledButton
                  key={preset.id}
                  className={classes.preset}
                  data-active={active || undefined}
                  onClick={() => choose(presetRange(preset.id))}
                >
                  <span>{preset.label}</span>
                  {active && <Check size={14} />}
                </UnstyledButton>
              );
            })}
            <span className={classes.preset} data-active={value.preset === "custom" || undefined} data-static>
              <span>Custom</span>
              {value.preset === "custom" && <Check size={14} />}
            </span>
          </nav>
          <div className={classes.calendar}>
            <DatePicker
              type="range"
              numberOfColumns={phone ? 1 : 2}
              value={draft}
              onChange={setDraft}
              defaultDate={dayjs(value.end).subtract(phone ? 0 : 1, "month").format("YYYY-MM-DD")}
              maxDate={dayjs().format("YYYY-MM-DD")}
              minDate="2015-08-14"
              allowSingleDateInRange
              classNames={CALENDAR_CLASSES}
            />
            <footer className={classes.footer}>
              <span className={classes.draft}>{draftText}</span>
              <Button variant="default" size="sm" onClick={() => setOpened(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={apply} disabled={!draft[0] || !draft[1]}>
                Apply
              </Button>
            </footer>
          </div>
        </div>
      </Popover.Dropdown>
    </Popover>
  );
}
