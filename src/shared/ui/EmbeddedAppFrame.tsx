import { useEffect, useState, type RefObject } from "react";
import { SwitchVisual } from "@/shared/ui/SwitchOverlay";
import { useFrameReady } from "@/shared/hooks/useFrameReady";
import classes from "@/shared/ui/EmbeddedAppFrame.module.css";

const READY_FALLBACK_MS = 10000;

type Props = {
  src: string;
  title: string;
  frameRef: RefObject<HTMLIFrameElement | null>;
  onLoad: () => void;
};

export function EmbeddedAppFrame({ src, title, frameRef, onLoad }: Props) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [readySrc, setReadySrc] = useState<string | null>(null);
  const ready = readySrc === src;

  useFrameReady(frameRef, src, () => setReadySrc(src));

  useEffect(() => {
    if (loadedSrc !== src || ready) return;
    const timer = setTimeout(() => setReadySrc(src), READY_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [loadedSrc, src, ready]);

  return (
    <div className={classes.wrap}>
      <iframe
        ref={frameRef}
        key={src}
        src={src}
        title={title}
        className={classes.frame}
        allow="clipboard-write"
        onLoad={() => {
          setLoadedSrc(src);
          onLoad();
        }}
      />
      <div className={classes.loader} data-ready={ready || undefined} aria-hidden={ready || undefined}>
        <SwitchVisual inline loop />
      </div>
    </div>
  );
}
