"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Whether `query` matches. Server rendering and hydration see `false`, then the browser's value. */
export const useMediaQuery = (query: string) =>
  useSyncExternalStore(
    useCallback(
      (onChange: () => void) => {
        const list = matchMedia(query);
        list.addEventListener("change", onChange);
        return () => list.removeEventListener("change", onChange);
      },
      [query],
    ),
    () => matchMedia(query).matches,
    () => false,
  );
