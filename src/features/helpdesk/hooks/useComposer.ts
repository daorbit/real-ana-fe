import { useCallback, useState } from "react";
import { MAX_FILES, readAttachments } from "../lib/attachments";
import { notify } from "@/shared/lib/notify";
import type { Attachment } from "../types";

interface Draft {
  body: string;
  attachments: Attachment[];
}

const EMPTY: Draft = { body: "", attachments: [] };
const drafts = new Map<string, Draft>();

export interface ComposerState extends Draft {
  canSend: boolean;
  setBody: (body: string) => void;
  addFiles: (files: File[]) => Promise<void>;
  removeAttachment: (id: string) => void;
  reset: () => void;
}

export function useComposer(key: string): ComposerState {
  const [, refresh] = useState(0);
  const draft = drafts.get(key) ?? EMPTY;

  const write = useCallback(
    (change: (current: Draft) => Draft) => {
      drafts.set(key, change(drafts.get(key) ?? EMPTY));
      refresh((count) => count + 1);
    },
    [key]
  );

  const addFiles = useCallback(
    async (files: File[]) => {
      const room = MAX_FILES - (drafts.get(key) ?? EMPTY).attachments.length;
      if (files.length > room) notify.info(`You can attach up to ${MAX_FILES} files.`);
      const { attachments, tooLarge } = await readAttachments(files.slice(0, Math.max(0, room)));
      if (tooLarge) notify.info("Files must be under 10 MB.");
      write((current) => ({ ...current, attachments: [...current.attachments, ...attachments] }));
    },
    [key, write]
  );

  return {
    ...draft,
    canSend: draft.body.trim().length > 0 || draft.attachments.length > 0,
    setBody: (body) => write((current) => ({ ...current, body })),
    addFiles,
    removeAttachment: (id) =>
      write((current) => ({ ...current, attachments: current.attachments.filter((file) => file.id !== id) })),
    reset: () => write(() => EMPTY),
  };
}
