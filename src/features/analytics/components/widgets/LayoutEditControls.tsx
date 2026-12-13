import { Button, Menu } from "@mantine/core";
import { Check, Pencil, Plus, SlidersHorizontal } from "lucide-react";
import { ToolbarIconButton } from "@/shared/ui/ToolbarIconButton";

export function LayoutEditControls({
  editing,
  dirty,
  saving,
  onToggleEdit,
  onDiscard,
  onSave,
  onAdd,
  disabled,
}: {
  disabled?: boolean;
  editing: boolean;
  dirty: boolean;
  saving: boolean;
  onToggleEdit?: () => void;
  onDiscard: () => void;
  onSave: () => void;
  onAdd: () => void;
}) {
  if (!editing && !dirty) {
    return (
      <Menu position="bottom-end" withinPortal shadow="md" width={240} disabled={disabled}>
        <Menu.Target>
          <ToolbarIconButton icon={SlidersHorizontal} label="Customize" size="sm" disabled={disabled} />
        </Menu.Target>
        <Menu.Dropdown>
          {onToggleEdit && (
            <Menu.Item leftSection={<Pencil size={14} />} onClick={onToggleEdit}>
              Edit layout
            </Menu.Item>
          )}
          <Menu.Item leftSection={<Plus size={14} />} onClick={onAdd}>
            Add widgets
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    );
  }

  return (
    <>
      {dirty ? (
        <>
          <Button variant="subtle" color="gray" onClick={onDiscard} disabled={saving}>
            Discard
          </Button>
          <Button color="emerald" leftSection={<Check size={15} />} onClick={onSave} loading={saving}>
            Save changes
          </Button>
        </>
      ) : (
        <Button color="emerald" leftSection={<Check size={15} />} onClick={onToggleEdit}>
          Done
        </Button>
      )}
      <ToolbarIconButton icon={Plus} label="Add widgets" size="sm" onClick={onAdd} />
    </>
  );
}
