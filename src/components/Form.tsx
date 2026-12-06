"use client";

import { Form as BaseForm } from "@base-ui/react/form";
import type { FormProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps, splitBaseProps } from "./Base";

export const Form = ({ className, style, children, ...props }: FormProps) => {
  const [baseProps, domProps] = splitBaseProps(props);
  const base = getBaseProps(baseProps, style);

  return (
    <BaseForm
      className={jo(["vui", "vui-form", base.className, className])}
      style={base.style}
      {...domProps}
    >
      {children}
    </BaseForm>
  );
};
