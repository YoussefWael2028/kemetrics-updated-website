import { useCallback, useEffect, useRef, useState } from "react";

const DRAG_START_PX = 4;
const MOMENTUM_MS = 220;
const MAX_MOMENTUM_STEPS = 3;
const VELOCITY_WINDOW_MS = 90;
const WHEEL_STEP_PX = 60;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function useChartGlide({
  length,
  windowSize = 7,
  intervalMs = 2800,
  resumeDelayMs = 4000,
  reducedMotion = false,
}) {
  const [start, setStart] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [showAll, setShowAll] = useState(false);

  const chartRef = useRef(null);
  const widthRef = useRef(0);
  const interactingRef = useRef(false);
  const lastActivityRef = useRef(0);
  const dragRef = useRef(null);
  const wheelRemainderRef = useRef(0);

  const size = Math.min(windowSize, Math.max(length, 1));
  const isWindowed = !showAll && length > size;
  const maxStart = Math.max(length - size, 0);
  const safeStart = clamp(start, 0, maxStart);

  const markActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  const step = useCallback(
    (delta) => {
      markActivity();
      setStart((current) => clamp(current + delta, 0, maxStart));
    },
    [markActivity, maxStart],
  );

  const goTo = useCallback(
    (index) => {
      markActivity();
      setStart(clamp(index, 0, maxStart));
    },
    [markActivity, maxStart],
  );

  const glideActive = playing && isWindowed && !reducedMotion;

  useEffect(() => {
    if (!glideActive) return undefined;
    const timer = setInterval(() => {
      if (document.hidden || interactingRef.current) return;
      if (Date.now() - lastActivityRef.current < resumeDelayMs) return;
      setStart((current) => (current >= maxStart ? 0 : current + 1));
    }, intervalMs);
    return () => clearInterval(timer);
  }, [glideActive, intervalMs, resumeDelayMs, maxStart]);

  useEffect(() => {
    const element = chartRef.current;
    if (!element) return undefined;

    function handleWheel(event) {
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const delta = horizontal
        ? event.deltaX
        : event.shiftKey
          ? event.deltaY
          : 0;
      if (!delta) return;
      event.preventDefault();
      wheelRemainderRef.current += delta;
      const steps = Math.trunc(wheelRemainderRef.current / WHEEL_STEP_PX);
      if (!steps) return;
      wheelRemainderRef.current -= steps * WHEEL_STEP_PX;
      setStart((current) => clamp(current + steps, 0, maxStart));
      markActivity();
    }

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [maxStart, markActivity, isWindowed]);

  const interactionHandlers = {
    onPointerEnter: () => {
      interactingRef.current = true;
    },
    onPointerLeave: () => {
      interactingRef.current = false;
      markActivity();
    },
    onFocus: () => {
      interactingRef.current = true;
    },
    onBlur: () => {
      interactingRef.current = false;
      markActivity();
    },
  };

  const dragHandlers = {
    onPointerDown: (event) => {
      if (!isWindowed) return;
      widthRef.current = event.currentTarget.getBoundingClientRect().width;
      dragRef.current = {
        x: event.clientX,
        origin: safeStart,
        captured: false,
        samples: [{ t: event.timeStamp, x: event.clientX }],
      };
      interactingRef.current = true;
    },
    onPointerMove: (event) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = event.clientX - drag.x;
      if (!drag.captured && Math.abs(dx) > DRAG_START_PX) {
        drag.captured = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      if (!drag.captured) return;
      drag.samples.push({ t: event.timeStamp, x: event.clientX });
      const stepPx = widthRef.current / size;
      setStart(clamp(Math.round(drag.origin - dx / stepPx), 0, maxStart));
    },
    onPointerUp: (event) => {
      const drag = dragRef.current;
      dragRef.current = null;
      interactingRef.current = false;
      markActivity();
      if (!drag?.captured) return;
      const recent = drag.samples.filter(
        (sample) => event.timeStamp - sample.t <= VELOCITY_WINDOW_MS,
      );
      if (recent.length < 2) return;
      const first = recent[0];
      const last = recent[recent.length - 1];
      const velocity = (last.x - first.x) / Math.max(last.t - first.t, 1);
      const stepPx = widthRef.current / size;
      const extra = clamp(
        Math.round((-velocity * MOMENTUM_MS) / stepPx),
        -MAX_MOMENTUM_STEPS,
        MAX_MOMENTUM_STEPS,
      );
      if (extra) setStart((current) => clamp(current + extra, 0, maxStart));
    },
    onPointerCancel: () => {
      dragRef.current = null;
      interactingRef.current = false;
      markActivity();
    },
    onKeyDown: (event) => {
      if (!isWindowed) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    },
  };

  return {
    chartRef,
    start: safeStart,
    end: isWindowed ? safeStart + size : length,
    windowSize: size,
    isWindowed,
    playing,
    glideActive,
    showAll,
    togglePlaying: () => setPlaying((current) => !current),
    toggleShowAll: () => setShowAll((current) => !current),
    goTo,
    interactionHandlers,
    dragHandlers,
  };
}