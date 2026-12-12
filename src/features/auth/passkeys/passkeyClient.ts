import type { startAuthentication, startRegistration } from "@simplewebauthn/browser";
import { api } from "@/shared/lib/http";
import type { IdentityProof } from "@/features/auth/components/settings/identityProof";

type CreationOptions = Parameters<typeof startRegistration>[0]["optionsJSON"];
type RequestOptions = Parameters<typeof startAuthentication>[0]["optionsJSON"];
type Challenge<T> = { options: T; challengeId: string };

export type SavedPasskey = {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
  synced: boolean;
};

const BASE = "/api/auth/passkeys";

const loadWebAuthn = () => import("@simplewebauthn/browser");

export function passkeysSupported(): boolean {
  return typeof window !== "undefined" && typeof window.PublicKeyCredential === "function";
}

export async function listPasskeys(): Promise<SavedPasskey[]> {
  const { passkeys } = await api.get<{ passkeys: SavedPasskey[] }>(BASE);
  return passkeys;
}

export async function addPasskey(proof: IdentityProof | Record<string, never>): Promise<SavedPasskey[]> {
  const [{ startRegistration }, challenge] = await Promise.all([
    loadWebAuthn(),
    api.post<Challenge<CreationOptions>>(`${BASE}/register/options`, proof),
  ]);
  const response = await startRegistration({ optionsJSON: challenge.options });
  const { passkeys } = await api.post<{ passkeys: SavedPasskey[] }>(`${BASE}/register/verify`, {
    challengeId: challenge.challengeId,
    response,
  });
  return passkeys;
}

export async function deletePasskey(id: string): Promise<void> {
  await api.del(`${BASE}/${encodeURIComponent(id)}`);
}

export async function provePasskey<T>(step: "login" | "unlock", autofill = false): Promise<T> {
  const [{ startAuthentication }, challenge] = await Promise.all([
    loadWebAuthn(),
    api.post<Challenge<RequestOptions>>(`${BASE}/${step}/options`, {}),
  ]);
  const response = await startAuthentication({ optionsJSON: challenge.options, useBrowserAutofill: autofill });
  return api.post<T>(`${BASE}/${step}/verify`, { challengeId: challenge.challengeId, response });
}

export async function passkeyAutofillSupported(): Promise<boolean> {
  if (!passkeysSupported()) return false;
  const { browserSupportsWebAuthnAutofill } = await loadWebAuthn();
  return browserSupportsWebAuthnAutofill();
}

export async function cancelPasskeyPrompt(): Promise<void> {
  const { WebAuthnAbortService } = await loadWebAuthn();
  WebAuthnAbortService.cancelCeremony();
}

export function passkeyCancelled(err: unknown): boolean {
  const name = (err as { name?: string })?.name;
  return name === "NotAllowedError" || name === "AbortError";
}
