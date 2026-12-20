import { Button, Switch } from "@mantine/core";
import { useTranslation } from "react-i18next";
import type { PushState } from "@/features/activity/usePush";
import { SettingsRow, SettingsRows } from "./SettingsRow";
import classes from "./Notifications.module.css";

const STATUS: Record<PushState, { tone?: "on" | "warn"; key: string; label: string }> = {
  on: { tone: "on", key: "activity.push.statusOn", label: "Enabled" },
  off: { key: "activity.push.statusOff", label: "Off" },
  working: { key: "activity.push.statusWorking", label: "Updating…" },
  denied: { tone: "warn", key: "activity.push.statusDenied", label: "Blocked" },
  unsupported: { key: "activity.push.statusUnsupported", label: "Not supported" },
  unconfigured: { key: "activity.push.statusUnconfigured", label: "Unavailable" },
};

const HELP: Partial<Record<PushState, { key: string; text: string }>> = {
  denied: {
    key: "activity.push.denied",
    text: "This browser is blocking notifications for the site. You'll need to allow them in your browser's site settings — it can't be re-asked from here.",
  },
  unsupported: {
    key: "activity.push.unsupported",
    text: "This browser doesn't support push notifications. On iPhone and iPad, add the dashboard to your home screen first.",
  },
  unconfigured: {
    key: "activity.push.unconfigured",
    text: "Push notifications aren't set up on this deployment yet.",
  },
};

interface Props {
  state: PushState;
  onEnable: () => void;
  onDisable: () => void;
  onTest: () => void;
  testing: boolean;
}

export function PushCard({ state, onEnable, onDisable, onTest, testing }: Props) {
  const { t } = useTranslation();
  const status = STATUS[state];
  const help = HELP[state];
  const unavailable = state === "unsupported" || state === "unconfigured" || state === "denied";

  return (
    <SettingsRows>
      <SettingsRow
        label={t("activity.push.title", "Browser notifications")}
        hint={
          <>
            <span className={classes.status} data-tone={status.tone}>
              {t(status.key, status.label)}
            </span>
            {help && <span className={classes.help}>{t(help.key, help.text)}</span>}
          </>
        }
        compact
      >
        <Switch
          size="md"
          checked={state === "on"}
          disabled={state === "working" || unavailable}
          onChange={(event) => (event.currentTarget.checked ? onEnable() : onDisable())}
          aria-label={t("activity.push.title", "Browser notifications")}
        />
      </SettingsRow>

      {state === "on" && (
        <SettingsRow label={t("activity.push.test", "Send test notification")} compact>
          <Button size="xs" radius="md" variant="default" loading={testing} onClick={onTest}>
            {t("activity.push.testAction", "Send")}
          </Button>
        </SettingsRow>
      )}
    </SettingsRows>
  );
}
