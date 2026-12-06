"use client";

import { TextMorph, type TextMorphProps } from "torph/react";

const canAnimate = () =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  typeof Element !== "undefined" &&
  typeof Element.prototype.getAnimations === "function";

/** Internal wrapper around `torph`'s `TextMorph` that falls back to a plain element in environments without Web Animations / `matchMedia` (e.g. JSDOM/SSR). */
export const Morph = ({ as = "span", className, style, children, ...props }: TextMorphProps) => {
  if (!canAnimate()) {
    const Component = as;
    return (
      <Component className={className} style={style}>
        {children}
      </Component>
    );
  }
  return (
    <TextMorph as={as} className={className} style={style} {...props}>
      {children}
    </TextMorph>
  );
};
