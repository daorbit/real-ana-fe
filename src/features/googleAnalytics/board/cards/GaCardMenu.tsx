import { ActionIcon, Menu } from "@mantine/core";
import { Download, Maximize2, MoreHorizontal, SlidersHorizontal, Trash2 } from "lucide-react";
import classes from "@/features/googleAnalytics/board/cards/gaCard.module.css";

type Props = {
  name: string;
  onExpand: () => void;
  onChange?: () => void;
  onDownload?: () => void;
  onRemove?: () => void;
};

export function GaCardMenu({ name, onExpand, onChange, onDownload, onRemove }: Props) {
  return (
    <Menu position="bottom-end" width={200} withinPortal>
      <Menu.Target>
        <ActionIcon size="md" variant="subtle" className={classes.icon} aria-label={`More options for ${name}`}>
          <MoreHorizontal size={16} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {onChange && (
          <Menu.Item leftSection={<SlidersHorizontal size={14} />} onClick={onChange}>
            Change widget
          </Menu.Item>
        )}
        <Menu.Item leftSection={<Maximize2 size={14} />} onClick={onExpand}>
          Open full size
        </Menu.Item>
        {onDownload && (
          <Menu.Item leftSection={<Download size={14} />} onClick={onDownload}>
            Download CSV
          </Menu.Item>
        )}
        {onRemove && (
          <Menu.Item color="red" leftSection={<Trash2 size={14} />} onClick={onRemove}>
            Remove
          </Menu.Item>
        )}
      </Menu.Dropdown>
    </Menu>
  );
}
