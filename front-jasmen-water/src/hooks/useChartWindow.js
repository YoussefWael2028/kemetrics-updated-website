import { useCallback, useEffect, useRef, useState } from "react";

const MIN_POINTS = 4;
const WHEEL_STEP = 1.15;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function useChartWindow(length) {
  const lastIndex = Math.max(length - 1, 0);
  const [range, setRange] = useState({ start: 0, end: lastIndex });
  const rangeRef = useRef(range);
  const containerRef = useRef(null);
  const pointersRef = useRef(new Map());
  const gestureRef = useRef(null);

  useEffect(() => {
    rangeRef.current = range;
  }, [range]);

  const apply = useCallback(
    (start, end) => {
      const minSize = Math.min(MIN_POINTS - 1, lastIndex);
      const size = clamp(Math.round(end - start), minSize, lastIndex);
      const nextStart = clamp(Math.round(start), 0, lastIndex - size);
      const next = { start: nextStart, end: nextStart + size };
      const current = rangeRef.current;
      if (next.start === current.start && next.end === current.end) return;
      rangeRef.current = next;
      setRange(next);
    },
    [lastIndex],
  );

  const reset = useCallback(() => {
    rangeRef.current = { start: 0, end: lastIndex };
    setRange({ start: 0, end: lastIndex });
  }, [lastIndex]);

  useEffect(() => {
    reset();
  }, [reset]);

  const zoom = useCallback(
    (factor, anchor) => {
      const { start, end } = rangeRef.current;
      const size = end - start;
      let nextSize = Math.round(size * factor);
      if (nextSize === size) nextSize += factor > 1 ? 1 : -1;
      const nextStart = start + (size - nextSize) * anchor;
      apply(nextStart, nextStart + nextSize);
    },
    [apply],
  );

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    function handleWheel(event) {
      event.preventDefault();
      const bounds = element.getBoundingClientRect();
      const anchor = clamp((event.clientX - bounds.left) / bounds.width, 0, 1);
      zoom(event.deltaY > 0 ? WHEEL_STEP : 1 / WHEEL_STEP, anchor);
    }

    element.addEventListener("wheel", handleWheel, { passive: false });
    return () => element.removeEventListener("wheel", handleWheel);
  }, [zoom]);

  const onPointerDown = useCallback((event) => {
    pointersRef.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    });
    const points = [...pointersRef.current.values()];
    if (points.length === 2) {
      gestureRef.current = {
        type: "pinch",
        distance: Math.hypot(
          points[0].x - points[1].x,
          points[0].y - points[1].y,
        ),
      };
    } else if (event.target.closest(".recharts-brush")) {
      gestureRef.current = null;
    } else {
      gestureRef.current = { type: "pan", x: event.clientX };
    }
  }, []);

  const onPointerMove = useCallback(
    (event) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });
      const gesture = gestureRef.current;
      if (!gesture) return;
      const element = containerRef.current;
      const bounds = element.getBoundingClientRect();

      if (gesture.type === "pinch") {
        const points = [...pointersRef.current.values()];
        if (points.length < 2) return;
        const distance = Math.hypot(
          points[0].x - points[1].x,
          points[0].y - points[1].y,
        );
        if (!gesture.distance || !distance) return;
        const center = (points[0].x + points[1].x) / 2;
        const anchor = clamp((center - bounds.left) / bounds.width, 0, 1);
        const ratio = gesture.distance / distance;
        if (Math.abs(ratio - 1) < 0.05) return;
        gestureRef.current = { type: "pinch", distance };
        zoom(ratio, anchor);
        return;
      }

      const { start, end } = rangeRef.current;
      const size = end - start;
      const shift = ((gesture.x - event.clientX) / bounds.width) * size;
      if (Math.abs(shift) < 1) return;
      gestureRef.current = { type: "pan", x: event.clientX };
      apply(start + shift, end + shift);
    },
    [apply, zoom],
  );

  const onPointerEnd = useCallback((event) => {
    pointersRef.current.delete(event.pointerId);
    const remaining = [...pointersRef.current.values()];
    gestureRef.current = remaining.length
      ? { type: "pan", x: remaining[0].x }
      : null;
  }, []);

  return {
    containerRef,
    range,
    apply,
    reset,
    isZoomed: range.start > 0 || range.end < lastIndex,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: onPointerEnd,
      onPointerCancel: onPointerEnd,
      onPointerLeave: onPointerEnd,
    },
  };
}