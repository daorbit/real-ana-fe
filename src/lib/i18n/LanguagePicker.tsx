import { Select, type ComboboxItem } from "@mantine/core";
import { LANGUAGES, readTranslateLanguage, setTranslateLanguage } from "@/lib/i18n/locale";
import { Flag } from "./Flag";
import classes from "./LanguagePicker.module.css";

const BY_CODE = new Map<string, (typeof LANGUAGES)[number]>(LANGUAGES.map((l) => [l.code, l]));

const OPTIONS = LANGUAGES.map((l) => ({
  value: l.code,
  label: l.native === l.label ? l.label : `${l.native} (${l.label})`,
}));

function LanguageOption({ option }: { option: ComboboxItem }) {
  const language = BY_CODE.get(option.value);
  return (
    <span className={classes.option} translate="no">
      {language && <Flag code={language.flag} />}
      <span lang={option.value}>{option.label}</span>
    </span>
  );
}

export function LanguageSelect({ id }: { id?: string }) {
  const active = readTranslateLanguage();
  const flag = BY_CODE.get(active)?.flag;

  return (
    <Select
      id={id}
      className="notranslate"
      data={OPTIONS}
      value={active}
      onChange={(code) => {
        if (code && code !== active) setTranslateLanguage(code);
      }}
      allowDeselect={false}
      searchable
      leftSection={flag && <Flag code={flag} />}
      renderOption={({ option }) => <LanguageOption option={option} />}
      comboboxProps={{ withinPortal: true, radius: "md", keepMounted: false }}
    />
  );
}
