import { Button } from "@mantine/core";
import { timeAgo } from "@/shared/lib/format";
import { confirmDelete } from "@/shared/lib/notify";
import { Bricks } from "@/shared/ui/Bricks";
import { SecurityGroup } from "./SecurityGroup";
import { useSessions, type Session } from "./useSessions";
import classes from "./Security.module.css";

const LOADING_ROWS = [{ height: 132 }];

function deviceLabel({ browser, os }: Session): string {
  if (browser && os) return `${browser} (${os})`;
  return browser || os || "Unknown device";
}

function SessionRow({ session, busy, onRevoke }: { session: Session; busy: boolean; onRevoke: () => void }) {
  return (
    <div className={classes.session}>
      <span className={classes.device}>
        {deviceLabel(session)}
        {session.current && <span className={classes.current}>Current</span>}
      </span>
      <span className={classes.location}>{session.location || "Unknown"}</span>
      <span className={classes.seen}>{session.current ? "Now" : timeAgo(session.lastSeenAt)}</span>
      {!session.current && (
        <Button
          className={classes.revoke}
          variant="subtle"
          color="red"
          size="compact-sm"
          radius="md"
          loading={busy}
          onClick={onRevoke}
        >
          Log out
        </Button>
      )}
    </div>
  );
}

export function SessionsPanel() {
  const { sessions, loading, revokingId, revokingOthers, revoke, revokeOthers } = useSessions();

  const confirmRevokeOthers = () => {
    confirmDelete({
      title: "Log out of all other devices?",
      body: "Every other device signed in to your account is logged out right away. You stay signed in here.",
      confirmLabel: "Log out others",
      confirmColor: "red",
      onConfirm: revokeOthers,
    });
  };

  return (
    <SecurityGroup
      label="Where you're logged in"
      action={
        sessions.some((s) => !s.current) && (
          <Button variant="default" size="xs" radius="md" loading={revokingOthers} onClick={confirmRevokeOthers}>
            Log out of other devices
          </Button>
        )
      }
    >
      {loading ? (
        <div className={classes.loading}>
          <Bricks rows={LOADING_ROWS} label="Loading devices" />
        </div>
      ) : sessions.length === 0 ? (
        <p className={classes.empty}>No active sessions found.</p>
      ) : (
        <>
          <div className={`${classes.session} ${classes.sessionHead}`}>
            <span>Device</span>
            <span>Location</span>
            <span>Last active</span>
          </div>
          {sessions.map((session) => (
            <SessionRow
              key={session.id}
              session={session}
              busy={revokingId === session.id}
              onRevoke={() => revoke(session.id)}
            />
          ))}
        </>
      )}
    </SecurityGroup>
  );
}
