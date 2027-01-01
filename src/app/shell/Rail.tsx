import { AppShell as MantineShell, Box, Group, ScrollArea } from "@mantine/core";
import { useAuth } from "@/features/auth/context";
import { useThemeMode } from "./useThemeMode";
import { ThemeToggleButton } from "./ThemeSwitch";
import classes from "./Rail.module.css";
import { RailBrand } from "./RailBrand";
import { SearchButton } from "./SearchButton";
import { NavGroups } from "./NavGroups";
import { RailWorkspaceHeader } from "./RailWorkspaceHeader";
import { AccountButton } from "./AccountButton";
import { DemoCard } from "./RailCards";
import { OrbitButton } from "./OrbitButton";
import { AiToolsCard } from "./AiToolsCard";
import { HelpButton } from "./HelpButton";
import { useNavGroups } from "./useNavGroups";
import { MobileMoreSheet } from "./mobile/MobileMoreSheet";

 
export function Rail({
  pathname,
  collapsed,
  mobile,
  onToggleRail,
  adminOpen,
  onToggleAdmin,
  onCloseNav,
}: {
  pathname: string;
  collapsed: boolean;
  mobile: boolean;
  onToggleRail: () => void;
  adminOpen: boolean;
  onToggleAdmin: () => void;
  onCloseNav: () => void;
}) {
  const { logout, isDemo } = useAuth();
  const { setMode } = useThemeMode();

  const groups = useNavGroups();

  if (mobile) {
    const cards = isDemo ? <DemoCard collapsed={false} onExit={logout} /> : <AiToolsCard collapsed={false} />;

    return (
      <MantineShell.Navbar p={0}>
        <MobileMoreSheet
          pathname={pathname}
          onClose={onCloseNav}
          cards={cards}
          account={
            <>
              <AccountButton />
              <HelpButton />
              <ThemeToggleButton onChange={setMode} />
            </>
          }
        />
      </MantineShell.Navbar>
    );
  }

  return (
    <MantineShell.Navbar p={collapsed ? 8 : "md"} className={classes.rail}>
      <MantineShell.Section visibleFrom="sm" mb="md">
        <Group gap={4} wrap="nowrap" align="center" justify={collapsed ? "center" : undefined}>
          {!collapsed && (
            <Box style={{ minWidth: 0, flex: 1 }}>
              <RailWorkspaceHeader collapsed={collapsed} />
            </Box>
          )}
          <RailBrand collapsed={collapsed} onToggle={onToggleRail} />
        </Group>
      </MantineShell.Section>

      <MantineShell.Section mb="lg">
        <div className={classes.searchRow} data-collapsed={collapsed || undefined}>
          <div className={classes.searchField}>
            <SearchButton collapsed={collapsed} />
          </div>
          <OrbitButton collapsed={collapsed} />
          <HelpButton collapsed={collapsed} />
        </div>
      </MantineShell.Section>

      <MantineShell.Section grow component={ScrollArea} type="never">
        <NavGroups
          groups={groups}
          pathname={pathname}
          collapsed={collapsed}
          adminOpen={adminOpen}
          onToggleAdmin={onToggleAdmin}
        />
      </MantineShell.Section>

      <MantineShell.Section pt="sm">
        {isDemo && <DemoCard collapsed={collapsed} onExit={logout} />}

        <div className={classes.foot} data-collapsed={collapsed || undefined}>
          {!isDemo && <AiToolsCard collapsed={collapsed} />}
          <div className={classes.accountRow}>
            <AccountButton collapsed={collapsed} />
            {!collapsed && <ThemeToggleButton onChange={setMode} />}
          </div>
        </div>
      </MantineShell.Section>
    </MantineShell.Navbar>
  );
}
