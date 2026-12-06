import type { Theme } from "@pierre/highlights";

/** Colors are `--c-*` suffixes, grouped as in CodeEditor's `highlightStyle`; other tokens keep the text color. */
export const codeTheme: Theme = {
  name: "vui",
  appearance: "dark",
  cssVariables: { prefix: "--c-" },
  style: {
    "editor.foreground": "text-default",
    "editor.background": "bg",
    syntax: Object.fromEntries(
      Object.entries({
        "text-muted": [
          "comment",
          "keyword.jsdoc",
          "type.jsdoc",
          "variable.jsdoc",
          "operator",
          "punctuation",
        ],
        "text-accent": [
          "number",
          "boolean",
          "constant.builtin",
          "function",
          "property",
          "attribute",
          "tag",
        ],
        "text-info": [
          "keyword",
          "type",
          "namespace",
          "punctuation.bracket",
          "title",
          "link_text",
          "link_uri",
        ],
      }).flatMap(([color, tokens]) => tokens.map((token) => [token, color])),
    ),
  },
};
