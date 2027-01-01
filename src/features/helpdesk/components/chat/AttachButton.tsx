import { ActionIcon, FileButton, Tooltip } from "@mantine/core";
import { Paperclip } from "lucide-react";

interface Props {
  onFiles: (files: File[]) => void;
}

export function AttachButton({ onFiles }: Props) {
  return (
    <FileButton multiple onChange={onFiles}>
      {(props) => (
        <Tooltip label="Attach a file" withArrow>
          <ActionIcon {...props} variant="subtle" color="gray" size={36} radius={10} aria-label="Attach a file">
            <Paperclip size={18} strokeWidth={1.8} />
          </ActionIcon>
        </Tooltip>
      )}
    </FileButton>
  );
}
