import { Suspense, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { AppShell as MantineShell, Box, Overlay } from "@mantine/core";
import { useDisclosure, useMediaQuery } from "@mantine/hooks";
import { useTranslation } from "react-i18next";
import { useWorkspace } from "@/features/workspace/context";
import { SwitchOverlay, useSwitchOverlay } from "@/shared/ui/SwitchOverlay";
import { useSyncWorkspaceTheme } from "@/features/auth/components/useSyncWorkspaceTheme";
import { CommandPalette } from "@/shared/ui/CommandPalette";
import { QuotaNudge } from "@/shared/ui/QuotaNudge";
import { PlanExpiryNotice } from "@/shared/ui/PlanExpiryNotice";
import { PushPrompt } from "@/shared/ui/PushPrompt";
import { OrbitExtensionPrompt } from "@/features/orbit/components/OrbitExtensionPrompt";
import { OfflineBar } from "@/shared/ui/OfflineBar";
import { ImpersonationBar } from "./shell/ImpersonationBar";
import { FetchProgress } from "@/shared/ui/FetchProgress";
import { RouteFallback } from "@/shared/ui/RouteFallback";
import { useDemo } from "@/features/demo/context";
import { DemoUnsupportedDialog } from "@/features/demo/DemoUnsupportedDialog";
import { Starfield } from "@/shared/ui/Starfield";
import { BG_STYLES, readThemePrefs } from "@/shared/lib/theme";
import { ActivityPanelProvider } from "@/features/activity/ActivityPanelContext";
import { TabBadge } from "@/features/activity/TabBadge";
import { usePushSessionLink } from "@/features/activity/usePushSessionLink";
import { Rail } from "./shell/Rail";
import { useRailState } from "./shell/useRailState";
import { MobileTabBar } from "./shell/MobileTabBar";
import { MobileAppBar } from "./shell/mobile/MobileAppBar";
import { PullIndicator } from "./shell/mobile/PullIndicator";
import { useMobileGestures } from "./shell/mobile/useMobileGestures";
import { useStuck } from "@/shared/lib/useStuck";
import { RailAutoCollapseContext, ShellMountedContext } from "./shell/ShellContext";
import { routeKey } from "./routeKey";
import { subscribeSettings } from "./settingsDialog";

function useStarfieldPreset(): boolean {
  const [on, setOn] = useState(
    () => BG_STYLES.find((b) => b.id === readThemePrefs().bg)?.kind === "stars",
  );
  useEffect(() => {
    const sync = () =>
      setOn(
        BG_STYLES.find((b) => b.id === readThemePrefs().bg)?.kind === "stars",
      );

    window.addEventListener("quantalog-theme-change", sync);
    return () => window.removeEventListener("quantalog-theme-change", sync);
  }, []);
  return on;
}

function useRouteMotionOff(): boolean {
  const osReduced = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const [off, setOff] = useState(() => !readThemePrefs().motion || osReduced());
  useEffect(() => {
    const sync = () => setOff(!readThemePrefs().motion || osReduced());
    window.addEventListener("quantalog-theme-change", sync);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    mq?.addEventListener("change", sync);
    return () => {
      window.removeEventListener("quantalog-theme-change", sync);
      mq?.removeEventListener("change", sync);
    };
  }, []);
  return off;
}

export function AppShell({ children }: { children: ReactNode }) {
  const mounted = useContext(ShellMountedContext);
  if (mounted) return <>{children}</>;
  return <ShellFrame>{children}</ShellFrame>;
}

export function ShellFrame({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const { active } = useWorkspace();
  const { demo } = useDemo();
  const loc = useLocation();

  const mobile = useMediaQuery("(max-width: 48em)") ?? false;

  const { collapsed, toggleRail, setAutoCollapsed, adminOpen, toggleAdmin } =
    useRailState(mobile);

  const wsSwitch = useSwitchOverlay(active?._id ?? null);
  const stars = useStarfieldPreset();
  const motionOff = useRouteMotionOff();

  const { scroller, indicator, panel, scrollToTop, isDetail } = useMobileGestures(mobile, loc.pathname);
  const { sentinel: scrollTop, stuck: scrolled } = useStuck();

  useSyncWorkspaceTheme(active?._id);
  usePushSessionLink();
  const [navOpen, { toggle: toggleNav, close: closeNav }] =
    useDisclosure(false);
  const pageKey = routeKey(loc.pathname);
  const pushIn = mobile && isDetail;
  useEffect(() => {
    closeNav();
  }, [loc.pathname, closeNav]);
  useEffect(() => subscribeSettings(closeNav), [closeNav]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
  }, [pageKey]);

  return (
    <ActivityPanelProvider>
      <TabBadge />
      <OfflineBar />
      <ImpersonationBar />
      <FetchProgress />
      <CommandPalette />
      <PushPrompt />
      <OrbitExtensionPrompt />
      <DemoUnsupportedDialog />
      {wsSwitch.active && active && (
        <SwitchOverlay
          label={active.name}
          sublabel={t("nav.loadingWorkspace")}
          onDone={wsSwitch.dismiss}
        />
      )}
      <MantineShell
        header={{ height: { base: "calc(3rem + env(safe-area-inset-top))", sm: 0 } }}
        navbar={{
          width: collapsed ? 56 : 232,
          breakpoint: "sm",
          collapsed: { mobile: !navOpen },
        }}
        padding={0}
        data-nav-open={navOpen || undefined}
      >
        <MobileAppBar pathname={loc.pathname} scrolled={scrolled} />

        <Rail
          pathname={loc.pathname}
          collapsed={collapsed}
          mobile={mobile}
          onToggleRail={toggleRail}
          adminOpen={adminOpen}
          onToggleAdmin={toggleAdmin}
          onCloseNav={closeNav}
        />

        {/* Under the drawer, not over it: Mantine puts the navbar at 101, and
            this used to sit at 190 — a dim layer above the open menu that
            swallowed every tap on its links. */}
        {navOpen && (
          <Overlay
            hiddenFrom="sm"
            className="m-nav-scrim"
            onClick={closeNav}
            zIndex={100}
            color="#000"
            backgroundOpacity={0.35}
            blur={6}
          />
        )}

        <MantineShell.Main
          id="main-content"
          className="app-main"
          style={{ position: "relative" }}
        >
          {demo && (
            <Box
              aria-hidden
              style={{
                position: "fixed",
                insetInline: 0,
                top: 0,
                height: 2,
                background: "var(--mantine-color-violet-5)",
                zIndex: 200,
              }}
            />
          )}

          <div className="app-panel" ref={panel}>
            {/* Inside the panel so it is clipped to the panel's radius and
                bounded by its border, exactly like the other backgrounds. */}
            {stars && (
              <Starfield variant="app" count={70} scrollTarget={scroller} />
            )}
            {mobile && <PullIndicator ref={indicator} />}
            <div className="app-panel__scroll" ref={scroller}>
              <div ref={scrollTop} className="app-panel__top" aria-hidden />
              <PlanExpiryNotice />
              <QuotaNudge />
              <Suspense fallback={<RouteFallback />}>
                <motion.div
                  key={pageKey}
                  className="route-fade"
                  initial={motionOff || !pushIn ? false : { opacity: 0, x: 28 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={motionOff ? { duration: 0 } : { duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                >
                  <ShellMountedContext.Provider value>
                    <RailAutoCollapseContext.Provider value={setAutoCollapsed}>
                      {children}
                    </RailAutoCollapseContext.Provider>
                  </ShellMountedContext.Provider>
                </motion.div>
              </Suspense>
            </div>

            <div id="panel-overlay-root" />
          </div>
        </MantineShell.Main>

        {mobile && (
          <MobileTabBar pathname={loc.pathname} moreOpen={navOpen} onMore={toggleNav} onReselect={scrollToTop} scroller={scroller} />
        )}
      </MantineShell>
    </ActivityPanelProvider>
  );
}
