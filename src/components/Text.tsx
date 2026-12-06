"use client";

import type { TextProps } from "../types";
import { jo } from "../utils/jo";
import { responsiveSizeClasses } from "../utils/responsive";
import { Morph } from "./Morph";

export const Text = ({
  as = "span",
  size,
  kind,
  bg,
  isBold = false,
  isMono = false,
  isCentered = false,
  isInline = false,
  isBalanced = false,
  wrap,
  clamp,
  morph = false,
  className = "",
  ...props
}: TextProps) => {
  const Component = as;
  const classes: string[] = ["vui vui-text", ...responsiveSizeClasses(size, () => undefined)];
  if (kind) classes.push(`kind-${kind}`);
  if (bg) classes.push(`bg-${bg}`);
  if (isMono) classes.push("is-mono");
  if (isBold) classes.push("is-bold");
  if (isCentered) classes.push("is-centered");
  if (isInline) classes.push("is-inline");
  if (isBalanced) classes.push("is-balanced");
  if (wrap) classes.push(`wrap-${wrap}`);
  if (clamp) classes.push(`clamp-${clamp}`);

  const fullClassName = jo([...classes, className]);
  if (morph) {
    return (
      <Morph as={as} className={fullClassName} style={props.style}>
        {props.children}
      </Morph>
    );
  }

  return <Component className={fullClassName} {...props} />;
};

export const H1 = ({ children, ...props }: TextProps & { children: React.ReactNode }) => {
  return (
    <Text as="h1" isBold size="2xl" {...props}>
      {children}
    </Text>
  );
};
export const H2 = ({ children, ...props }: TextProps & { children: React.ReactNode }) => {
  return (
    <Text as="h2" isBold size="xl" {...props}>
      {children}
    </Text>
  );
};
export const H3 = ({ children, ...props }: TextProps & { children: React.ReactNode }) => {
  return (
    <Text as="h3" isBold size="lg" {...props}>
      {children}
    </Text>
  );
};
export const H4 = ({ children, ...props }: TextProps & { children: React.ReactNode }) => {
  return (
    <Text as="h4" isBold size="md" {...props}>
      {children}
    </Text>
  );
};
