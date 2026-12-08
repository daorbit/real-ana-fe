import { ActionIcon, Menu } from "@mantine/core";
import { Check, Maximize2, Minimize2, MoreHorizontal, Trash2 } from "lucide-react";
import { GA_VIEW_META } from "@/features/googleAnalytics/board/gaWidgetSpec";
import type { GaView } from "@/features/googleAnalytics/board/gaWidgetCatalog";
import classes from "@/features/googleAnalytics/board/gaBoard.module.css";

type Props = {
  name: string;
  views: GaView[];
  view: GaView;
  maximized: boolean;
  onView: (view: GaView) => void;
  onToggleSize: () => void;
  onRemove?: () => void;
};

export function GaPanelMenu({ name, views, view, maximized, onView, onToggleSize, onRemove }: Props) {
  return (
    <Menu position="bottom-end" width={200} withinPortal>
      <Menu.Target>
        <ActionIcon size="md" variant="subtle" className={classes.iconButton} aria-label={`More options for ${name}`}>
          <MoreHorizontal size={16} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {views.length > 1 && (
          <>
            <Menu.Label>Show as</Menu.Label>
            {views.map((v) => {
              const meta = GA_VIEW_META[v];
              return (
                <Menu.Item
                  key={v}
                  leftSection={<meta.icon size={14} />}
                  rightSection={v === view ? <Check size={14} /> : null}
                  aria-checked={v === view}
                  onClick={() => onView(v)}
                >
                  {meta.label}
                </Menu.Item>
              );
            })}
            <Menu.Divider />
          </>
        )}
        <Menu.Item leftSection={maximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />} onClick={onToggleSize}>
          {maximized ? "Restore size" : "Expand"}
        </Menu.Item>
        {onRemove && (
          <Menu.Item color="red" leftSection={<Trash2 size={14} />} onClick={onRemove}>
            Remove from board
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
