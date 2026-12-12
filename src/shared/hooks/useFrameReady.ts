import { useEffect, useRef, type RefObject } from "react";

const READY = "quantalog:frame-ready";

export function useFrameReady(frameRef: RefObject<HTMLIFrameElement | null>, src: string, onReady: () => void) {
  const latest = useRef(onReady);
  latest.current = onReady;

  useEffect(() => {
    const origin = new URL(src, window.location.href).origin;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== origin) return;
      if (event.source !== frameRef.current?.contentWindow) return;
      if ((event.data as { type?: unknown } | null)?.type !== READY) return;
      latest.current();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [frameRef, src]);
}
