import type { GaCustomFilter, GaField, GaFilterOp } from "@/features/googleAnalytics/lib/gaCustomReport";

const VALUE_LIMIT = 120;
const OPS = new Set<GaFilterOp>(["eq", "ne", "has", "nhas", "start", "end", "re", "nre"]);

type SetFilter = GaCustomFilter & { field: GaField };

function encodeValue(value: string): string {
  let binary = "";
  new TextEncoder().encode(value).forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeValue(raw: string): string | null {
  try {
    const padded = raw.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(raw.length / 4) * 4, "=");
    const binary = atob(padded);
    return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
  } catch {
    return null;
  }
}

export function encodeFilters(filters: SetFilter[]): string {
  return filters
    .map((f) => `${f.field.id}*${f.op}*${encodeValue(f.value.trim().slice(0, VALUE_LIMIT))}`)
    .join("!");
}

export function decodeFilters(raw: string, labelOf: (id: string) => string): SetFilter[] {
  return raw
    .split("!")
    .filter(Boolean)
    .flatMap((part): SetFilter[] => {
      const [id, op, encoded] = part.split("*");
      const value = encoded === undefined ? null : decodeValue(encoded);
      if (!id || !OPS.has(op as GaFilterOp) || !value) return [];
      return [{ field: { id, label: labelOf(id) }, op: op as GaFilterOp, value }];
    });
}
