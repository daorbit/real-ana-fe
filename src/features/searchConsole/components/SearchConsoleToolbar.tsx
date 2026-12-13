import type { ReactNode } from "react";
import { Menu } from "@mantine/core";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";
import { ExternalLink, Link2Off, LogOut, MoreHorizontal, RotateCw } from "lucide-react";
import { useRefreshSearchPerformanceMutation } from "@/app/store";
import { errMessage, notify } from "@/shared/lib/notify";
import { timeAgo } from "@/shared/lib";
import type { SearchType } from "@/shared/types";
import { propertyLabel } from "../searchMetrics";
import { SearchRangeSelect } from "./SearchRangeSelect";
import { SearchTypeMenu } from "./SearchTypeMenu";
import type { SearchConsoleLink } from "./SearchConsoleGate";
import classes from "./searchConsole.module.css";

export function SearchConsoleToolbar({
  workspaceId,
  siteId,
  days,
  onDaysChange,
  type,
  onTypeChange,
  link,
  busy,
  fetchedAt,
  finder,
}: {
  finder?: ReactNode;
  workspaceId: string;
  siteId: string;
  days: number;
  onDaysChange: (days: number) => void;
  type: SearchType;
  onTypeChange: (type: SearchType) => void;
  link: SearchConsoleLink;
  busy: boolean;
  fetchedAt?: string;
}) {
  const [refresh, { isLoading: refreshing }] = useRefreshSearchPerformanceMutation();
  const consoleUrl = `https://search.google.com/search-console?resource_id=${encodeURIComponent(link.propertyUrl)}`;
  const spinning = refreshing || busy;

  const reload = async () => {
    try {
      await refresh({ workspaceId, siteId, days, type }).unwrap();
      notify.success("Fresh numbers from Google");
    } catch (e) {
      notify.error(errMessage(e, "Could not refresh from Google."));
    }
  };

  const propertyKind = link.propertyUrl.startsWith("sc-domain:") ? "Domain property" : "URL-prefix property";

  return (
    <div className={classes.toolbar}>
      <div className={classes.headerText}>
        <img src="/brands/google-search-console.svg" alt="" width={20} height={20} className={classes.brandMark} />
        <span className={classes.propertyName}>{propertyLabel(link.propertyUrl)}</span>
        {fetchedAt && <span className={classes.meta}>Updated {timeAgo(fetchedAt)}</span>}
      </div>

      <div className={classes.headerActions}>
        <div className={classes.filters}>
          <SearchTypeMenu type={type} onChange={onTypeChange} disabled={refreshing} />
          <SearchRangeSelect days={days} onChange={onDaysChange} disabled={refreshing} className={classes.rangeSeg} />
        </div>
        {finder}
        <ToolbarIconButton
          icon={RotateCw}
          label="Fetch the latest from Google"
          size="sm"
          loading={spinning}
          onClick={() => void reload()}
        />
        <Menu position="bottom-end" width={300}>
          <Menu.Target>
            <ToolbarIconButton icon={MoreHorizontal} label="Search visibility settings" size="sm" />
          </Menu.Target>
          <Menu.Dropdown>
            <div className={classes.menuInfo}>
              <span className={classes.menuInfoTitle}>{propertyKind}</span>
              {link.googleEmail && <span className={classes.menuInfoText}>Read through {link.googleEmail}</span>}
            </div>
            <Menu.Divider />
            <Menu.Item
              component="a"
              href={consoleUrl}
              target="_blank"
              rel="noopener noreferrer"
              leftSection={<ExternalLink size={14} />}
            >
              Open in Google Search Console
            </Menu.Item>
            {link.onChangeProperty && (
              <Menu.Item leftSection={<Link2Off size={14} />} onClick={link.onChangeProperty}>
                Change property
              </Menu.Item>
            )}
            {link.onDisconnect && (
              <>
                <Menu.Divider />
                <Menu.Item color="red" leftSection={<LogOut size={14} />} onClick={link.onDisconnect}>
                  Disconnect Search visibility
                </Menu.Item>
              </>
            )}
          </Menu.Dropdown>
        </Menu>
      </div>
    </div>
  );
}
