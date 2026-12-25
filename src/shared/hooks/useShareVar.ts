import { useLayoutEffect, useRef } from "react";

export function useShareVar<T extends HTMLElement>(share: number) {
  const ref = useRef<T>(null);

  useLayoutEffect(() => {
    ref.current?.style.setProperty("--share", String(Math.max(0, Math.min(1, share))));
  }, [share]);

  return ref;
}
