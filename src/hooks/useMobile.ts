"use client";

import { useMediaQuery } from "./useMediaQuery";

export const useMobile = (breakpoint = 768) => useMediaQuery(`(max-width: ${breakpoint}px)`);
