import { useState } from "react";
import { Button, UnstyledButton } from "@mantine/core";
import { LogOut, ShieldCheck, StickyNote } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { LogoutDialog } from "@/app/shell/LogoutDialog";
import { ADMIN_TOOLS_PATH } from "@/features/admin/lib/adminSections";
import { useAdminToolsAccess, useAuth } from "@/features/auth/context";
import { useNotes } from "@/features/notes";
import { useWorkspaceApps } from "@/features/workspace/useWorkspaceApps";
import { notify } from "@/shared/lib/notify";
import classes from "./SettingsNav.module.css";

const ICON = { size: 17, strokeWidth: 1.75, className: classes.icon, "aria-hidden": true } as const;

export function SettingsNavFooter({ onLeave }: { onLeave: (proceed: () => void) => void }) {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const isAdmin = useAdminToolsAccess() !== null;
  const notes = useNotes();
  const { notes: notesOn } = useWorkspaceApps();
  const [logoutOpen, setLogoutOpen] = useState(false);

  return (
    <div className={`${classes.group} ${classes.footer}`}>
      {notesOn && (
        <UnstyledButton className={classes.item} onClick={() => onLeave(() => notes.open())}>
          <StickyNote {...ICON} />
          {t("nav.notes", "Notes")}
        </UnstyledButton>
      )}
      {isAdmin && (
        <UnstyledButton component={Link} to={ADMIN_TOOLS_PATH} className={classes.item}>
          <ShieldCheck {...ICON} />
          {t("nav.adminTools", "Admin tools")}
        </UnstyledButton>
      )}
      <Button
        className={classes.logout}
        color="red"
        data-keep-color
        radius="md"
        justify="flex-start"
        leftSection={<LogOut size={17} strokeWidth={2} aria-hidden />}
        onClick={() => setLogoutOpen(true)}
      >
        {t("nav.logout", "Log out")}
      </Button>

      <LogoutDialog
        opened={logoutOpen}
        onStay={() => setLogoutOpen(false)}
        onLogout={() => {
          setLogoutOpen(false);
          logout();
          notify.info(t("nav.loggedOut"));
        }}
      />
    </div>
  );
}
