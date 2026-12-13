import { Link } from "react-router-dom";
import { Button, Text } from "@mantine/core";
import { CalendarClock, Link2, Plus } from "lucide-react";
import { StartHero, StartScreen } from "@/shared/ui/start/StartScreen";
import { APPS_PATH } from "@/features/integrations/lib/appsPath";
import { useInstagramAccess } from "@/features/social/hooks/useInstagramAccess";
import { WeekStrip } from "./WeekStrip";

export function SocialStartPanel({
  connected,
  disabled,
  onCreate,
}: {
  connected: boolean;
  disabled: boolean;
  onCreate: (date?: string) => void;
}) {
  const networks = useInstagramAccess() ? "LinkedIn or Instagram" : "LinkedIn";
  return (
    <StartScreen>
      <StartHero
        id="social-start-title"
        icon={CalendarClock}
        hue="pink"
        title={connected ? "Nothing scheduled yet" : "Post on schedule, without the reminders"}
        text={
          connected
            ? "Write a post, pick a time and Quantalog publishes it for you — once, or on a repeating schedule."
            : `Connect ${networks} and Quantalog publishes your posts at the time you choose — once, or every week on repeat.`
        }
      >
        {connected ? (
          <Button size="md" color="emerald" leftSection={<Plus size={16} />} disabled={disabled} onClick={() => onCreate()}>
            Schedule your first post
          </Button>
        ) : (
          <>
            <Button
              component={Link}
              to={APPS_PATH}
              size="md"
              color="emerald"
              leftSection={<Link2 size={16} />}
            >
              Connect {networks}
            </Button>
            <Text size="xs" c="dimmed" ta="center">
              Takes a few seconds. You can disconnect it any time from Apps.
            </Text>
          </>
        )}
      </StartHero>

      <WeekStrip interactive={connected && !disabled} onPickDay={(date) => onCreate(date)} />
    </StartScreen>
  );
}
