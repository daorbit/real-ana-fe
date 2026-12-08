import { useRef, type RefObject } from "react";
import { Link } from "react-router-dom";
import { UnstyledButton } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { prefetchRoute } from "@/app/routePrefetch";
import { haptic } from "@/shared/lib/haptics";
import { MoreColorIcon } from "./colorIcons";
import { MOBILE_TABS as TABS } from "./mobileTabs";
import { useCompactOnScroll } from "./mobile/useCompactOnScroll";

export function MobileTabBar({
  pathname,
  moreOpen,
  onMore,
  onReselect,
  scroller,
}: {
  pathname: string;
  moreOpen: boolean;
  onMore: () => void;
  onReselect: () => void;
  scroller: RefObject<HTMLElement | null>;
}) {
  const { t } = useTranslation();
  const compact = useCompactOnScroll(scroller, pathname);
  const onTab = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
  const anyTab = TABS.some((tab) => onTab(tab.to, tab.exact));
  const activeIndex = moreOpen ? -1 : TABS.findIndex((tab) => onTab(tab.to, tab.exact));
  const sliderIndex = useRef(0);
  if (activeIndex >= 0) sliderIndex.current = activeIndex;

  return (
    <nav className="m-tabbar" data-compact={(compact && !moreOpen) || undefined} aria-label={t("nav.primary", "Primary")}>
      <div className="m-tabbar__glass m-tabbar__tabs">
        <span
          className="m-tabbar__slider"
          data-index={sliderIndex.current}
          data-visible={activeIndex >= 0 || undefined}
          aria-hidden
        />
        {TABS.map(({ to, labelKey, label, icon: Icon, image, exact }) => {
          const active = !moreOpen && onTab(to, exact);
          return (
            <Link
              key={to}
              to={to}
              className="m-tab"
              data-active={active}
              aria-current={active ? "page" : undefined}
              onTouchStart={() => void prefetchRoute(to)}
              onFocus={() => void prefetchRoute(to)}
              onClick={(e) => {
                haptic();
                if (pathname !== to) return;
                e.preventDefault();
                onReselect();
              }}
            >
              <span className="m-tab__pill">
                {image ? (
                  <img src={image} width={22} height={22} alt="" className="m-tab__logo" />
                ) : (
                  Icon && <Icon size={24} />
                )}
              </span>
              <span className="m-tab__label">{t(labelKey, label)}</span>
            </Link>
          );
        })}
      </div>
      <div className="m-tabbar__glass m-tabbar__more">
        <UnstyledButton
          className="m-tab"
          // "More" is where you are when the drawer is open, or when the current
          // page is one of the destinations that only lives in the drawer.
          data-active={moreOpen || !anyTab}
          aria-expanded={moreOpen}
          onClick={() => {
            haptic();
            onMore();
          }}
        >
          <span className="m-tab__pill">
            <MoreColorIcon size={24} />
          </span>
          <span className="m-tab__label">{t("nav.more", "More")}</span>
        </UnstyledButton>
      </div>
    </nav>
  );
}
