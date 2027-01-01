import type { ClipboardEvent, DragEvent, KeyboardEvent, ReactNode } from "react";
import { ActionIcon, Textarea } from "@mantine/core";
import { ArrowUp } from "lucide-react";
import type { ComposerState } from "../../hooks/useComposer";
import { AttachButton } from "./AttachButton";
import { AttachmentList } from "./AttachmentList";
import classes from "./Composer.module.css";

interface Props {
  composer: ComposerState;
  label: string;
  placeholder: string;
  onSend: () => void;
  layout?: "bar" | "box";
  minRows?: number;
  autoFocus?: boolean;
  note?: boolean;
  header?: ReactNode;
  action?: ReactNode;
}

const touchOnly = window.matchMedia("(pointer: coarse)").matches;

export function Composer({
  composer,
  label,
  placeholder,
  onSend,
  layout = "bar",
  minRows = 1,
  autoFocus,
  note,
  header,
  action,
}: Props) {
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || touchOnly || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (composer.canSend) onSend();
  };

  const takeFiles = (event: ClipboardEvent | DragEvent, files: FileList) => {
    if (!files.length) return;
    event.preventDefault();
    void composer.addFiles(Array.from(files));
  };

  const field = (
    <Textarea
      variant="unstyled"
      autosize
      minRows={minRows}
      maxRows={8}
      value={composer.body}
      placeholder={placeholder}
      aria-label={label}
      autoFocus={autoFocus && !touchOnly}
      onChange={(event) => composer.setBody(event.currentTarget.value)}
      onKeyDown={onKeyDown}
      onPaste={(event) => takeFiles(event, event.clipboardData.files)}
      className={classes.field}
      classNames={{ input: classes.input }}
    />
  );

  const attach = <AttachButton onFiles={(files) => void composer.addFiles(files)} />;

  const send = action ?? (
    <ActionIcon
      size={44}
      radius={10}
      className={classes.send}
      onClick={onSend}
      disabled={!composer.canSend}
      aria-label="Send"
    >
      <ArrowUp size={20} strokeWidth={2.2} />
    </ActionIcon>
  );

  return (
    <div
      className={classes.composer}
      data-layout={layout}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => takeFiles(event, event.dataTransfer.files)}
    >
      <div className={classes.box} data-note={note || undefined}>
        {header}
        <AttachmentList attachments={composer.attachments} onRemove={composer.removeAttachment} />
        {layout === "bar" ? (
          <div className={classes.line}>
            {field}
            {attach}
          </div>
        ) : (
          <>
            {field}
            <div className={classes.bar}>
              {attach}
              <div className={classes.actions}>{send}</div>
            </div>
          </>
        )}
      </div>
      {layout === "bar" && send}
    </div>
  );
}
