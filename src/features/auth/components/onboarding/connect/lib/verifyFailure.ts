import { errMessage } from "@/shared/lib/notify";

export type VerifyFailure = { access: boolean; message: string };

const ACCESS_KINDS = new Set(["forbidden", "not_found", "revoked"]);
const REFUSED = new Set([400, 403, 409]);

export class SourceAccessError extends Error {}

export function verifyFailure(error: unknown): VerifyFailure | null {
  if (error instanceof SourceAccessError) return { access: true, message: "" };

  const { status, data } = (error ?? {}) as { status?: unknown; data?: { kind?: string } };
  if (data?.kind) return ACCESS_KINDS.has(data.kind) ? { access: true, message: "" } : null;
  if (typeof status !== "number" || !REFUSED.has(status)) return null;
  return { access: false, message: errMessage(error, "Google refused the connection.") };
}
