"use client";

import { useSyncExternalStore } from "react";

const query = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(query).matches;
const getServerSnapshot = () => false;

// Server and initial hydration retain the complete natural document layout.
export function useDesktopScene() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
