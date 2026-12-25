import { useEffect, useRef, useState } from "react";

export function useReached<T extends Element>() {
  const ref = useRef<T>(null);
  const [reached, setReached] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || reached) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) setReached(true);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [reached]);

  return { ref, reached };
}
