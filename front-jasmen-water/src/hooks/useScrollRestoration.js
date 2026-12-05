import { useEffect, useLayoutEffect, useRef } from "react";

const savedPositions = new Map();

function getScroller() {
  return document.querySelector("main");
}

export function useScrollRestoration(key, ready) {
  const restored = useRef(false);

  useEffect(() => {
    const scroller = getScroller();
    if (!scroller) return undefined;
    const save = () => savedPositions.set(key, scroller.scrollTop);
    scroller.addEventListener("scroll", save, { passive: true });
    return () => scroller.removeEventListener("scroll", save);
  }, [key]);

  useLayoutEffect(() => {
    if (!ready || restored.current) return;
    restored.current = true;
    const scroller = getScroller();
    const top = savedPositions.get(key);
    if (scroller && top) scroller.scrollTop = top;
  }, [key, ready]);
}
