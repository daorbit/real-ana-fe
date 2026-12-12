import { Link } from "react-router-dom";
import { Group, Text, ThemeIcon, UnstyledButton } from "@mantine/core";
import { LogOut, PlayCircle, UserPlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/features/auth/context";
import { NavAction } from "./NavLink";
import classes from "./Rail.module.css";

/** An outstanding invitation, one at a time. */
export function PendingInviteCard() {
  const { user } = useAuth();
  const invites = user?.pendingInvites ?? [];
  if (!invites.length) return null;

  // One at a time. Someone with three outstanding invitations still accepts
  // them one by one, and a stack of cards would crowd out the navigation.
  const [invite] = invites;

  return (
    <UnstyledButton
      component={Link}
      to={`/invite/${invite.token}`}
      className="tile"
      style={{ display: "block", width: "100%", padding: "10px 12px", marginBottom: 8 }}
    >
      <Group gap={8} wrap="nowrap" align="flex-start">
        <ThemeIcon size={20} radius="xl" variant="light" color="emerald">
          <UserPlus size={11} />
        </ThemeIcon>
        <div style={{ minWidth: 0 }}>
          <Text size="xs" fw={600} lh={1.3}>
            You&apos;ve been invited
          </Text>
          <Text size="xs" c="dimmed" lh={1.35} truncate>
            {invite.workspaceName} · {invite.role}
          </Text>
          {invites.length > 1 && (
            <Text size="xs" c="dimmed" lh={1.35}>
              +{invites.length - 1} more
            </Text>
          )}
        </div>
      </Group>
    </UnstyledButton>
  );
}


/**
 * A read-only demo session.
 *
 * A persistent card, not a toast, because it explains why every action is
 * disabled — and it is the way out.
 */
export function DemoCard({ collapsed, onExit }: { collapsed: boolean; onExit: () => void }) {
  const { t } = useTranslation();

  if (collapsed) {
    return (
      <NavAction
        collapsed
        icon={PlayCircle}
        color="var(--violet-2)"
        label={t("nav.exitDemo")}
        tooltip={`${t("nav.demoMode")} — ${t("nav.exitDemo")}`}
        onClick={onExit}
        mb={8}
      />
    );
  }

  return (
    <div className={classes.demo}>
      <span className={classes.demoIcon}>
        <PlayCircle size={16} />
      </span>
      <span className={classes.orbitText}>
        <span className={classes.orbitTitle}>{t("nav.demoMode")}</span>
        <span className={classes.orbitHint}>{t("nav.demoBlurb")}</span>
      </span>
      <UnstyledButton className={classes.demoExit} onClick={onExit} aria-label={t("nav.exitDemo")}>
        <LogOut size={12} />
        {t("nav.exit", "Exit")}
      </UnstyledButton>
    </div>
  );
}
