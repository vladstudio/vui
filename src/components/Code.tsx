"use client";

import { codeToTokens, isSupportedLanguage } from "@pierre/highlights";
import { useMemo } from "react";
import type { CodeProps } from "../types";
import { codeTheme } from "../utils/codeTheme";
import { jo } from "../utils/jo";
import { Text } from "./Text";

/** Highlighting takes about 3 ms per 1000 lines and makes the markup ten times longer, so longer text stays plain. */
const MAX_HIGHLIGHTED_LENGTH = 100_000;

const escape = (text: string) =>
  text.replace(/[&<>]/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt" }[c]};`);

const toHtml = (code: string, language = "") =>
  code.length <= MAX_HIGHLIGHTED_LENGTH && isSupportedLanguage(language)
    ? codeToTokens(code, { lang: language, theme: codeTheme })
        .tokens.map((line) =>
          line
            .map(({ content, color }) => `<span style="color:${color}">${escape(content)}</span>`)
            .join(""),
        )
        .join("\n")
    : escape(code);

export const Code = ({ code, language, className, ...props }: CodeProps) => {
  const html = useMemo(() => toHtml(code, language), [code, language]);
  return (
    <Text as="pre" isMono className={jo(["vui-code", className])} {...props}>
      <code dangerouslySetInnerHTML={{ __html: html }} />
    </Text>
  );
};
