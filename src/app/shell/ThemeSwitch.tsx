import { ActionIcon, Tooltip, useComputedColorScheme } from "@mantine/core";
import { Moon, Sun } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ThemeMode } from "@/shared/lib/theme";
import classes from "./Rail.module.css";

export function ThemeToggleButton({ onChange }: { onChange: (mode: ThemeMode) => void }) {
  const { t } = useTranslation();
  const dark = useComputedColorScheme("dark") === "dark";
  const label = dark ? t("nav.lightMode", "Light mode") : t("nav.darkMode", "Dark mode");

  return (
    <Tooltip label={label} withArrow openDelay={200}>
      <ActionIcon
        variant="subtle"
        color="gray"
        size={34}
        radius="md"
        className={classes.themeToggle}
        onClick={() => onChange(dark ? "light" : "dark")}
        aria-label={label}
      >
        {dark ? <Sun size={16} /> : <Moon size={16} />}
      </ActionIcon>
    </Tooltip>
  );
}
