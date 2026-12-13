import { useCallback, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";

export type UrlParamPatch = Record<string, string | string[] | null | undefined>;

export function useUrlParams() {
  const { search } = useLocation();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(search), [search]);

  const patch = useCallback(
    (changes: UrlParamPatch) => {
      const out = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(changes)) {
        out.delete(key);
        if (Array.isArray(value)) value.forEach((v) => out.append(key, v));
        else if (value) out.set(key, value);
      }
      const next = out.toString();
      navigate({ search: next ? `?${next}` : "", hash: window.location.hash }, { replace: true });
    },
    [navigate],
  );

  return { params, patch };
}

export function useUrlParam<T extends string = string>(
  key: string,
  fallback: T,
  allowed?: readonly T[],
): [T, (next: T) => void] {
  const { params, patch } = useUrlParams();
  const raw = params.get(key) as T | null;
  const value = raw !== null && (!allowed || allowed.includes(raw)) ? raw : fallback;
  const set = useCallback((next: T) => patch({ [key]: next === fallback ? null : next }), [patch, key, fallback]);
  return [value, set];
}
