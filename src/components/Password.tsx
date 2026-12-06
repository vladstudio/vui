"use client";

import { useState } from "react";
import type { InputProps } from "../types";
import { Input } from "./Input";

export const Password = (props: Omit<InputProps, "type" | "actions">) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <Input
      {...props}
      type={isVisible ? "text" : "password"}
      actions={{ [isVisible ? "Hide" : "Show"]: () => setIsVisible((v) => !v) }}
    />
  );
};
