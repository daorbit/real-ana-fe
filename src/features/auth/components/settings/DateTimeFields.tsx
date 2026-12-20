import { Select } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { LOCALES, TIMEZONES } from "./constants";
import type { ProfileForm } from "./useProfileForm";
import classes from "./Profile.module.css";

export function DateTimeFields({ form }: { form: ProfileForm }) {
  const { t } = useTranslation();
  const { dateLocale, setDateLocale, timezone, setTimezone, preview } = form;

  return (
    <section className={classes.dates}>
      <header className={classes.datesHead}>
        <h3 className={classes.datesTitle}>{t("settings.datesTitle")}</h3>
        <span className={classes.example}>{preview}</span>
      </header>
      <div className={classes.fields}>
        <Select
          label={t("settings.dateFormat")}
          data={LOCALES}
          value={dateLocale}
          onChange={(v) => setDateLocale(v ?? "")}
          allowDeselect={false}
          comboboxProps={{ withinPortal: true, radius: "md" }}
        />
        <Select
          label={t("settings.timezone")}
          data={TIMEZONES}
          value={timezone}
          onChange={(v) => setTimezone(v ?? "")}
          allowDeselect={false}
          searchable
          comboboxProps={{ withinPortal: true, radius: "md", keepMounted: false }}
        />
      </div>
    </section>
  );
}
