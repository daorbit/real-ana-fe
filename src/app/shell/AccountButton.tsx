import { UnstyledButton } from "@mantine/core";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/features/auth/context";
import { prefetchRoute } from "@/app/routePrefetch";
import { openSettings } from "@/app/settingsDialog";
import { UserAvatar } from "@/shared/ui/UserAvatar";
import classes from "./Rail.module.css";

const warmUp = () => void prefetchRoute("/app/settings");

export function AccountButton({ collapsed = false }: { collapsed?: boolean }) {
  const { user } = useAuth();
  const name = user?.name ?? "";
  const initials = (user?.firstName || name || "?").slice(0, 2).toUpperCase();

  return (
    <UnstyledButton
      className={classes.account}
      data-collapsed={collapsed || undefined}
      aria-haspopup="dialog"
      aria-label={`${name || "Account"}: open settings`}
      onMouseEnter={warmUp}
      onFocus={warmUp}
      onClick={() => openSettings("profile")}
    >
      <UserAvatar src={user?.avatarUrl} color="emerald" radius="xl" size={collapsed ? 30 : 32}>
        {initials}
      </UserAvatar>
      {!collapsed && (
        <>
          <span className={classes.accountText}>
            <span className={classes.accountName}>{name}</span>
            <span className={classes.accountEmail}>{user?.email}</span>
          </span>
          <ChevronRight size={14} className={classes.accountChevron} />
        </>
      )}
    </UnstyledButton>
  );
}
