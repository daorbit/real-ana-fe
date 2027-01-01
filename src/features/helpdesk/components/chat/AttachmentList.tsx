import { ActionIcon } from "@mantine/core";
import { FileText, X } from "lucide-react";
import { formatBytes } from "@/features/media/lib";
import type { Attachment } from "../../types";
import classes from "./AttachmentList.module.css";

interface Props {
  attachments: Attachment[];
  onRemove?: (id: string) => void;
}

export function AttachmentList({ attachments, onRemove }: Props) {
  if (!attachments.length) return null;
  return (
    <ul className={classes.list} data-editing={onRemove ? true : undefined}>
      {attachments.map((file) => (
        <li key={file.id} className={classes.item}>
          {file.preview ? (
            <img src={file.preview} alt={file.name} className={classes.image} />
          ) : (
            <span className={classes.file}>
              <FileText size={18} strokeWidth={1.7} aria-hidden />
              <span className={classes.name} translate="no">
                {file.name}
              </span>
              <span className={classes.size}>{formatBytes(file.size)}</span>
            </span>
          )}
          {onRemove && (
            <ActionIcon
              variant="default"
              size={22}
              radius={6}
              className={classes.remove}
              onClick={() => onRemove(file.id)}
              aria-label={`Remove ${file.name}`}
            >
              <X size={13} />
            </ActionIcon>
          )}
        </li>
      ))}
    </ul>
  );
}
