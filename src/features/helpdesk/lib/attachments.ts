import type { Attachment } from "../types";
import { uid } from "./uid";

export const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const PREVIEW_SIDE = 900;
const PREVIEW_TYPES = /^image\/(png|jpe?g|webp|gif)$/;

async function imagePreview(file: File): Promise<string | undefined> {
  if (!PREVIEW_TYPES.test(file.type)) return undefined;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, PREVIEW_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/webp", 0.8);
  } catch {
    return undefined;
  }
}

export async function readAttachments(files: File[]) {
  const allowed = files.filter((file) => file.size <= MAX_BYTES);
  const attachments = await Promise.all(
    allowed.map(async (file): Promise<Attachment> => ({
      id: uid(),
      name: file.name,
      size: file.size,
      preview: await imagePreview(file),
    }))
  );
  return { attachments, tooLarge: allowed.length < files.length };
}
