import { useEffect, useRef, useState } from "react";
import { TextInput, UnstyledButton } from "@mantine/core";
import { Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  SETTINGS_SECTIONS,
  type SettingsSection,
  type SettingsSectionId,
} from "@/features/auth/components/settings/settingsSections";
import { SettingsNavFooter } from "./SettingsNavFooter";
import classes from "./SettingsNav.module.css";

const SCOPES: SettingsSection["scope"][] = ["account", "workspace", "help"];

export function SettingsNav({
  active,
  onSelect,
  onLeave,
}: {
  active: SettingsSectionId;
  onSelect: (id: SettingsSectionId) => void;
  onLeave: (proceed: () => void) => void;
}) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const activeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  const needle = query.trim().toLowerCase();
  const matches = SETTINGS_SECTIONS.filter((s) =>
    `${t(s.labelKey, s.label)} ${s.description} ${s.keywords}`.toLowerCase().includes(needle),
  );
  const groups = SCOPES.map((scope) => ({ scope, items: matches.filter((s) => s.scope === scope) })).filter(
    (group) => group.items.length > 0,
  );

  return (
    <nav className={classes.nav} aria-label={t("settings.title", "Settings")}>
      <TextInput
        className={classes.search}
        size="sm"
        radius="md"
        placeholder="Search"
        aria-label="Search settings"
        leftSection={<Search size={15} />}
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && needle && matches[0]) onSelect(matches[0].id);
        }}
        data-autofocus
      />

      {groups.map(({ scope, items }) => (
        <div key={scope} className={classes.group}>
          {items.map(({ id, icon: Icon, label, labelKey }) => (
            <UnstyledButton
              key={id}
              ref={id === active ? activeRef : undefined}
              className={classes.item}
              data-active={id === active || undefined}
              aria-current={id === active ? "page" : undefined}
              onClick={() => onSelect(id)}
            >
              <Icon size={17} strokeWidth={1.75} className={classes.icon} aria-hidden />
              {t(labelKey, label)}
            </UnstyledButton>
          ))}
        </div>
      ))}

      {groups.length === 0 && <p className={classes.empty}>No settings match.</p>}

      {!needle && <SettingsNavFooter onLeave={onLeave} />}
    </nav>
  );
}
