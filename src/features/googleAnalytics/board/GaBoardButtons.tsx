import { Button } from "@mantine/core";
import { Pencil, Plus } from "lucide-react";

export function GaBoardButtons({ onEdit, onAdd }: { onEdit?: () => void; onAdd: () => void }) {
  return (
    <>
      {onEdit && (
        <Button size="xs" variant="default" leftSection={<Pencil size={14} />} onClick={onEdit}>
          Edit
        </Button>
      )}
      <Button size="xs" leftSection={<Plus size={14} />} onClick={onAdd}>
        Add widget
      </Button>
    </>
  );
}
