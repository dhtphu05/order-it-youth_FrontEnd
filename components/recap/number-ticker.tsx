"use client";

import { useEffect, useRef } from "react";
import {
  useInView,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

// Adapted from Magic UI Number Ticker, Copyright (c) Magic UI, MIT.
// https://magicui.design/r/number-ticker.json — license in docs/showcase.md.
export default function NumberTicker({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduced = useReducedMotion();
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 60, stiffness: 100 });

  useEffect(() => {
    if (reduced) {
      if (ref.current)
        ref.current.textContent = Intl.NumberFormat("vi-VN").format(value);
      return;
    }
    if (!inView) return;
    const unsubscribe = spring.on("change", (latest) => {
      if (ref.current)
        ref.current.textContent = Intl.NumberFormat("vi-VN", {
          maximumFractionDigits: 0,
        }).format(latest);
    });
    motionValue.set(value);
    return unsubscribe;
  }, [inView, reduced, motionValue, spring, value]);

  return (
    <span>
      <span className="sr-only">
        {Intl.NumberFormat("vi-VN").format(value)}
      </span>
      <span ref={ref} aria-hidden="true">
        {Intl.NumberFormat("vi-VN").format(value)}
      </span>
    </span>
  );
}
