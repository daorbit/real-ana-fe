const UNAVAILABLE = new Set(["not-configured", "no-site"]);
const LINKED = new Set(["ready", "loading", "error"]);

export const isGoogleOffered = (kind: string) => !UNAVAILABLE.has(kind);

export const isGoogleLinked = (kind: string) => LINKED.has(kind);
