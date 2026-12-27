import { useEffect, useState } from "react";
import { Combobox, useCombobox } from "@mantine/core";
import { Check, ChevronDown, Search } from "lucide-react";
import type { FrameworkGuide, FrameworkId } from "@/features/workspace/frameworks";
import { searchFrameworks } from "@/features/workspace/lib/searchFrameworks";
import { BrandIcon } from "@/shared/ui/BrandIcon";
import f from "../FormSteps.module.css";
import classes from "./FrameworkSelect.module.css";

type Props = {
  labelId: string;
  value: FrameworkGuide;
  onChange: (framework: FrameworkId) => void;
};

export function FrameworkSelect({ labelId, value, onChange }: Props) {
  const [search, setSearch] = useState("");
  const combobox = useCombobox({
    onDropdownOpen: () => {
      combobox.updateSelectedOptionIndex("active", { scrollIntoView: true });
      combobox.focusSearchInput();
    },
    onDropdownClose: () => {
      combobox.resetSelectedOption();
      setSearch("");
    },
  });
  const { selectFirstOption } = combobox;
  const valueId = `${labelId}-value`;

  useEffect(() => {
    if (search) selectFirstOption();
  }, [search, selectFirstOption]);

  const pick = (framework: string) => {
    onChange(framework as FrameworkId);
    combobox.closeDropdown();
    combobox.focusTarget();
  };

  return (
    <Combobox store={combobox} onOptionSubmit={pick} position="bottom-start" offset={8} withinPortal>
      <Combobox.Target targetType="button">
        <button
          type="button"
          className={f.bigInput}
          data-open={combobox.dropdownOpened || undefined}
          aria-labelledby={`${labelId} ${valueId}`}
          onClick={() => combobox.toggleDropdown()}
        >
          <span className={classes.value}>
            <span className={classes.icon} aria-hidden>
              <BrandIcon framework={value.id} size={24} />
            </span>
            <span id={valueId} className={classes.name} translate="no">
              {value.label}
            </span>
            <ChevronDown size={20} className={classes.chevron} aria-hidden />
          </span>
        </button>
      </Combobox.Target>

      <Combobox.Dropdown className={classes.dropdown}>
        <Combobox.Search
          value={search}
          onChange={(event) => setSearch(event.currentTarget.value)}
          placeholder="Search"
          aria-label="Search platforms"
          leftSection={<Search size={16} aria-hidden />}
          classNames={{ input: classes.search }}
        />
        <Combobox.Options className={classes.options} aria-labelledby={labelId}>
          {searchFrameworks(search).map((section) => (
            <Combobox.Group key={section.id} label={section.label} classNames={{ groupLabel: classes.groupLabel }}>
              {section.guides.map(({ id, label }) => (
                <Combobox.Option key={id} value={id} active={id === value.id} className={classes.option}>
                  <span className={classes.icon} aria-hidden>
                    <BrandIcon framework={id} size={20} />
                  </span>
                  <span className={classes.name} translate="no">
                    {label}
                  </span>
                  {id === value.id && <Check size={16} strokeWidth={2.25} className={classes.check} aria-hidden />}
                </Combobox.Option>
              ))}
            </Combobox.Group>
          ))}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}
