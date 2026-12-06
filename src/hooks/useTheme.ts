"use client";

import { useEffect } from "react";
import { useMediaQuery } from "./useMediaQuery";

export const useTheme = () => {
  const dark = useMediaQuery("(prefers-color-scheme: dark)");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  return dark;
};
