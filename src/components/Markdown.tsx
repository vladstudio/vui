"use client";

import DOMPurify from "dompurify";
import { Lexer, Marked, type Token, Tokenizer, type Tokens } from "marked";
import { ReactParser, ReactRenderer } from "marked-react";
import type { ReactNode } from "react";
import { createContext, Fragment, memo, useContext, useEffect, useState } from "react";
import type { MarkdownProps } from "../types";
import { jo } from "../utils/jo";
import { getBaseProps } from "./Base";
import { Card } from "./Card";
import { Code } from "./Code";
import { CopyButton } from "./CopyButton";
import { Line } from "./Line";

// marked-react exposes a positional `this.elementId` per renderer call; using it
// for keys keeps them stable across renders so React reconciles in place.
type RendererThis = { elementId: string };

const codeRenderer = (renderCodeBlock?: MarkdownProps["renderCodeBlock"]) =>
  function code(this: RendererThis, snippet: string, lang?: string) {
    const language = lang?.split(/\s/)[0];
    const custom = renderCodeBlock?.(snippet, language);
    if (custom !== undefined && custom !== null && custom !== false) {
      return <Fragment key={`code-${this.elementId}`}>{custom}</Fragment>;
    }
    return <Code key={`code-${this.elementId}`} code={snippet} language={language} />;
  };

const getPurify = () =>
  typeof DOMPurify.sanitize === "function"
    ? DOMPurify
    : typeof window !== "undefined"
      ? DOMPurify(window)
      : undefined;

const sanitizeHtml = (html: string, imageSrc?: (src: string) => string) => {
  const purify = getPurify();
  if (!purify) return "";
  if (!imageSrc) return purify.sanitize(html);
  const hook = (node: Element) => {
    if (node.tagName === "IMG") {
      const src = node.getAttribute("src");
      if (src) node.setAttribute("src", imageSrc(src));
    }
  };
  purify.addHook("beforeSanitizeAttributes", hook);
  try {
    return purify.sanitize(html);
  } finally {
    purify.removeHook("beforeSanitizeAttributes", hook);
  }
};

const renderer = {
  code: codeRenderer(),
  hr(this: RendererThis) {
    return <Line key={`hr-${this.elementId}`} />;
  },
  html(this: RendererThis, html: string) {
    return (
      <span
        key={`html-${this.elementId}`}
        dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }}
      />
    );
  },
  table(this: RendererThis, children: ReactNode[]) {
    return (
      <Card
        key={`table-${this.elementId}`}
        kind="bordered"
        className="vui-table-container vui-table-scroll"
      >
        <table className="vui vui-table vui-table-row-lines">{children}</table>
      </Card>
    );
  },
  tableHeader(this: RendererThis, children: ReactNode) {
    return (
      <thead key={`thead-${this.elementId}`} className="vui-table-head">
        {children}
      </thead>
    );
  },
  tableBody(this: RendererThis, children: ReactNode[]) {
    return <tbody key={`tbody-${this.elementId}`}>{children}</tbody>;
  },
  tableRow(this: RendererThis, children: ReactNode[]) {
    return (
      <tr key={`tr-${this.elementId}`} className="vui-table-row">
        {children}
      </tr>
    );
  },
  tableCell(
    this: RendererThis,
    children: ReactNode[],
    flags: { header?: boolean; align?: "left" | "center" | "right" | null },
  ) {
    const Tag = flags.header ? "th" : "td";
    const pad = getBaseProps({ pad: ["sm", "lg"] });
    const style = flags.align ? { ...pad.style, textAlign: flags.align } : pad.style;
    return (
      <Tag
        key={`tc-${this.elementId}`}
        className={jo(["vui-table-cell", flags.header && "head-cell", pad.className])}
        style={style}
      >
        {children}
      </Tag>
    );
  },
};

// `==text==` highlights: a `mark` token, delimited like GFM's `~~text~~` but with exactly two `=`.
type MarkToken = { type: "mark"; raw: string; text: string; tokens: Token[] };

// marked's own strikethrough tokenizer, which reads its delimiters from `this.rules`, run with `=` delimiters.
const asMarkRule = (rule: RegExp) =>
  new RegExp(rule.source.replaceAll("~~?", "==").replaceAll("~", "="), rule.flags);
const markRules = {
  delLDelim: asMarkRule(Lexer.rules.inline.gfm.delLDelim),
  delRDelim: asMarkRule(Lexer.rules.inline.gfm.delRDelim),
};

const marked = new Marked({
  gfm: true,
  breaks: true,
  // GFM's plain-text rule only stops at characters that may start syntax, which `=` isn't.
  extensions: [
    {
      name: "mark",
      level: "inline",
      start: (src) => src.indexOf("=="),
      tokenizer: () => undefined,
    },
  ],
  tokenizer: {
    del(src, maskedSrc, prevChar) {
      if (!src.startsWith("==")) return false;
      const rules = { ...this.rules, inline: { ...this.rules.inline, ...markRules } };
      const del = Tokenizer.prototype.del.call({ ...this, rules }, src, maskedSrc, prevChar);
      const mark: MarkToken | undefined = del && { ...del, type: "mark" };
      // The highlight shares strikethrough's place in marked's inline order, so it returns as one.
      return mark as unknown as Tokens.Del | undefined;
    },
  },
});

const isMark = (token: Token): token is MarkToken => token.type === "mark";

// marked-react's parser renders only marked's own token types, so this one renders `mark` and hands it the rest.
class Parser extends ReactParser {
  override parseInline(tokens: Token[] = []): ReactNode[] {
    if (!tokens.some(isMark)) return super.parseInline(tokens);
    return tokens.map((token, index) => (
      <Fragment key={index}>
        {isMark(token) ? <mark>{this.parseInline(token.tokens)}</mark> : super.parseInline([token])}
      </Fragment>
    ));
  }
}

// marked would read the opening `---` as an <hr> and the keys above the closing `---` as a setext <h2>.
const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

// Fence longer than any backtick run in the frontmatter, so a line inside it cannot close the block.
const frontmatterAsCode = (md: string) =>
  md.replace(FRONTMATTER, (_, body: string) => {
    const longestRun = Math.max(0, ...(body.match(/`+/g) ?? []).map((run) => run.length));
    const fence = "`".repeat(Math.max(3, longestRun + 1));
    return `${fence}yaml\n${body}\n${fence}\n`;
  });

// Inside a link, renderCode and renderText render nothing of their own, so a link's label never nests another link.
const InLink = createContext(false);
const OutsideLinks = ({ children, inLink }: { children: () => ReactNode; inLink: ReactNode }) =>
  useContext(InLink) ? inLink : children();

const STREAM_WORD_MS = 320;
type StreamRun = { start: number; text: string; delay: number | null };
type StreamClock = { now: number; seenAt: number[] };
const StreamClockContext = createContext<StreamClock | null>(null);
const streamSeenAt = new WeakMap<object, number[]>();

function getStreamClock(key: object): StreamClock {
  let seenAt = streamSeenAt.get(key);
  if (!seenAt) {
    seenAt = [];
    streamSeenAt.set(key, seenAt);
  }
  return { now: Date.now(), seenAt };
}

function computeRuns(word: string, base: number, now: number, seenAt: number[]): StreamRun[] {
  const runs: StreamRun[] = [];
  let runStart = 0;
  let runDelay: number | null | undefined;
  for (let i = 0; i < word.length; i++) {
    const idx = base + i;
    if (seenAt[idx] === undefined) seenAt[idx] = now;
    const elapsed = now - seenAt[idx]!;
    const delay = elapsed >= STREAM_WORD_MS ? null : elapsed === 0 ? 0 : -elapsed;
    if (runDelay !== undefined && delay !== runDelay) {
      runs.push({ start: runStart, text: word.slice(runStart, i), delay: runDelay });
      runStart = i;
    }
    runDelay = delay;
  }
  if (runStart < word.length) {
    runs.push({ start: runStart, text: word.slice(runStart), delay: runDelay ?? null });
  }
  return runs;
}

// Freeze animationDelay on mount so subsequent stream renders never mutate or restart an in-flight CSS animation;
// a negative delay only takes effect if React remounts the span mid-flight (e.g. when a link wraps the text).
function StreamSpan({ delay, children }: { delay: number; children: string }) {
  const [initialDelay] = useState(delay);
  return (
    <span
      className="vui-stream-word"
      style={initialDelay < 0 ? { animationDelay: `${initialDelay}ms` } : undefined}
    >
      {children}
    </span>
  );
}

/** Wraps newly arrived text runs in an in-place fade-in span while streaming; already-revealed text stays plain. */
export function StreamWords({ text, offset }: { text: string; offset?: number }) {
  const clock = useContext(StreamClockContext);
  const [localSeenAt] = useState<number[]>(() => []);
  if (!clock || !text) return text;
  const seenAt = offset !== undefined ? clock.seenAt : localSeenAt;
  const parts = text.split(/(\s+)/);
  const nodes: ReactNode[] = [];
  let pos = offset ?? 0;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i]!;
    const start = pos;
    pos += part.length;
    if (!part || /^\s+$/.test(part)) {
      nodes.push(part);
      continue;
    }
    const runs = computeRuns(part, start, clock.now, seenAt);
    if (runs.length === 1 && runs[0]!.delay === null) {
      nodes.push(part);
      continue;
    }
    nodes.push(
      <Fragment key={i}>
        {runs.map((run) =>
          run.delay === null ? (
            run.text
          ) : (
            <StreamSpan key={run.start} delay={run.delay}>
              {run.text}
            </StreamSpan>
          ),
        )}
      </Fragment>,
    );
  }
  return nodes;
}

const STREAM_DELIMS = ["**", "__", "~~", "==", "*", "_"] as const;
const isWordChar = (ch: string | undefined) => !!ch && /[A-Za-z0-9]/.test(ch);

/** Stabilizes unclosed Markdown syntax at the trailing edge of a streaming response. */
export function completeStreamingMarkdown(rawMd: string): string {
  if (!rawMd) return rawMd;
  const md = rawMd.replace(/\r\n/g, "\n");

  // Unclosed leading frontmatter: close it so `frontmatterAsCode` renders a yaml block instead of `<hr>`.
  if (!FRONTMATTER.test(md) && md.startsWith("---\n")) {
    return `${md.replace(/\n$/, "")}\n---`;
  }

  // Track fenced code blocks so we don't mutate inline syntax inside unclosed fences.
  const lines = md.split("\n");
  let openFence: { char: string; len: number } | null = null;
  let lastFenceEnd = 0;
  let offset = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const lineEnd = offset + line.length + (i < lines.length - 1 ? 1 : 0);
    if (!openFence) {
      const open = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
      if (open && !(open[1]![0] === "`" && open[2]!.includes("`"))) {
        openFence = { char: open[1]![0]!, len: open[1]!.length };
      }
    } else {
      const close = line.match(/^ {0,3}(`{3,}|~{3,})\s*$/);
      if (close && close[1]![0] === openFence.char && close[1]!.length >= openFence.len) {
        openFence = null;
        lastFenceEnd = lineEnd;
      }
    }
    offset = lineEnd;
  }

  if (openFence) return md;

  // Only repair the trailing paragraph/block after the last blank line or closed fence.
  const blankMatch = md.slice(lastFenceEnd).match(/[\s\S]*\n\n/);
  const blockStart = blankMatch ? lastFenceEnd + blankMatch[0].length : lastFenceEnd;
  const head = md.slice(0, blockStart);
  let tail = md.slice(blockStart);

  // Scan trailing block for unclosed inline code or emphasis/highlight/strike delimiters.
  let tickLen: number | null = null;
  let tickStart = -1;
  let lineStart = 0;
  const stack: { delim: string; index: number }[] = [];

  for (let i = 0; i < tail.length; i++) {
    const ch = tail[i]!;
    if (ch === "\n") {
      lineStart = i + 1;
      continue;
    }
    if (ch === "\\") {
      i++;
      continue;
    }
    if (ch === "`") {
      let run = 1;
      while (tail[i + run] === "`") run++;
      if (tickLen === null) {
        tickLen = run;
        tickStart = i;
      } else if (run === tickLen) {
        tickLen = null;
        tickStart = -1;
      }
      i += run - 1;
      continue;
    }
    if (tickLen !== null) continue;

    // Skip link/image URL destinations `](...)` on the same line so `_`, `*`, `~`, `=` in URLs don't open delimiters.
    if (ch === "]" && tail[i + 1] === "(") {
      const close = tail.indexOf(")", i + 2);
      const nl = tail.indexOf("\n", i + 2);
      if (close !== -1 && (nl === -1 || close < nl)) {
        i = close;
        continue;
      }
      if (nl === -1) break;
    }

    // Exclude thematic breaks at line start from inline delimiter matching.
    if (/^[ \t]*(?:>[ \t]*)*$/.test(tail.slice(lineStart, i))) {
      const lineEnd = tail.indexOf("\n", i);
      const rest = lineEnd === -1 ? tail.slice(i) : tail.slice(i, lineEnd);
      if (/^(?:(\*[ \t]*){3,}|(_[ \t]*){3,})$/.test(rest)) {
        i = lineEnd === -1 ? tail.length : lineEnd - 1;
        continue;
      }
    }

    const delim = STREAM_DELIMS.find((d) => tail.startsWith(d, i));
    if (!delim) continue;
    if (delim[0] === "_" && isWordChar(tail[i - 1]) && isWordChar(tail[i + delim.length])) continue;

    let existing = -1;
    for (let j = stack.length - 1; j >= 0; j--) {
      if (stack[j]!.delim === delim) {
        existing = j;
        break;
      }
    }
    if (existing !== -1) stack.length = existing;
    // Opening delimiters cannot be followed by whitespace (excludes `* ` list bullets and spaced `2 * 3` operators).
    else if (!/\s/.test(tail[i + delim.length] ?? "")) stack.push({ delim, index: i });
    i += delim.length - 1;
  }

  if (tickLen !== null) {
    // Trim dangling backticks with no content yet, otherwise close the inline code span.
    tail =
      tickStart + tickLen === tail.length
        ? tail.slice(0, tickStart)
        : `${tail}${"`".repeat(tickLen)}`;
    return head + tail;
  }

  // Outside inline code: hide incomplete trailing images, close incomplete links,
  // and unwrap unclosed trailing `[label` / `[label]` so `[` doesn't flash before `](url)`.
  tail = tail.replace(/!\[[^\]\n]*(?:\](?:\([^)\n]*)?)?$/, "");
  tail = tail.replace(/(?<!!)(\[[^\]\n]+\]\([^)\n]*)$/, "$1)");
  tail = tail.replace(/(?<!!)\[([^\]\n]*)\]?$/, "$1");

  while (
    stack.length > 0 &&
    stack[stack.length - 1]!.index + stack[stack.length - 1]!.delim.length === tail.length
  ) {
    const dangling = stack.pop()!;
    tail = tail.slice(0, dangling.index);
  }
  for (let i = stack.length - 1; i >= 0; i--) {
    tail += stack[i]!.delim;
  }

  // Hold back incomplete trailing block prefixes (including ones emptied after stripping dangling `[` or `**`)
  // so they don't flash as setext headings, literal `###`, unindented `1.`, or empty bullets.
  tail = tail.replace(/(?:^|\n)[ \t]*(?:[-*+]+|=+|#{1,6}|\d+\.|>)[ \t]*$/, "");

  return head + tail;
}

const withRenderers = ({
  renderCode,
  renderText,
  renderLink,
  renderCodeBlock,
  imageSrc,
  isStreaming,
  takeOffset,
}: Pick<
  MarkdownProps,
  "renderCode" | "renderText" | "renderLink" | "renderCodeBlock" | "imageSrc" | "isStreaming"
> & {
  takeOffset?: (text: string) => number;
}) => ({
  ...renderer,
  ...(renderCodeBlock && { code: codeRenderer(renderCodeBlock) }),
  ...(imageSrc && {
    image(this: RendererThis, src: string, alt: string, title: string | null) {
      return (
        <img
          key={`img-${this.elementId}`}
          src={imageSrc(src)}
          alt={alt}
          title={title ?? undefined}
        />
      );
    },
    html(this: RendererThis, html: string) {
      return (
        <span
          key={`html-${this.elementId}`}
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(html, imageSrc) }}
        />
      );
    },
  }),
  ...((renderCode || renderText || renderLink || isStreaming) && {
    // Unless `renderLink` renders it, marked-react's own link, with VUI's options: no base URL, and a new tab.
    link(this: RendererThis, href: string, children: ReactNode) {
      return (
        <InLink.Provider key={`link-${this.elementId}`} value>
          {renderLink?.(href, children) ?? (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          )}
        </InLink.Provider>
      );
    },
  }),
  ...(renderCode && {
    codespan(this: RendererThis, code: string) {
      return (
        <OutsideLinks key={`codespan-${this.elementId}`} inLink={<code>{code}</code>}>
          {() => renderCode(code, <code>{code}</code>)}
        </OutsideLinks>
      );
    },
  }),
  ...((renderText || isStreaming) && {
    text(this: RendererThis, text: string) {
      const streamed = isStreaming ? (
        <StreamWords key={`text-${this.elementId}`} text={text} offset={takeOffset?.(text)} />
      ) : (
        text
      );
      return renderText ? (
        <OutsideLinks key={`text-${this.elementId}`} inLink={streamed}>
          {() => renderText(text)}
        </OutsideLinks>
      ) : (
        streamed
      );
    },
  }),
});

// Memoized: ancestor re-renders and <CopyableMarkdown>'s hover toggle don't re-parse.
const MarkdownContent = memo(function MarkdownContent({
  md,
  className,
  singleFontSize,
  renderCode,
  renderText,
  renderLink,
  renderCodeBlock,
  imageSrc,
  isStreaming,
}: MarkdownProps) {
  const [streamKey] = useState(() => ({}));

  useEffect(() => {
    if (!isStreaming) streamSeenAt.delete(streamKey);
  }, [isStreaming, streamKey]);

  if (!md) return null;

  const streamClock = isStreaming ? getStreamClock(streamKey) : null;
  const preparedMd = isStreaming ? completeStreamingMarkdown(md) : md;
  let offset = 0;
  const takeOffset = (text: string) => {
    const start = offset;
    offset += text.length;
    return start;
  };
  return (
    <StreamClockContext.Provider value={streamClock}>
      <div
        className={jo([
          "vui vui-markdown",
          singleFontSize && "vui-markdown--single-font-size",
          className,
        ])}
      >
        {new Parser({
          renderer: new ReactRenderer({
            renderer: withRenderers({
              renderCode,
              renderText,
              renderLink,
              renderCodeBlock,
              imageSrc,
              isStreaming,
              takeOffset,
            }),
            openLinksInNewTab: true,
          }),
        }).parse(marked.lexer(frontmatterAsCode(preparedMd)))}
      </div>
    </StreamClockContext.Provider>
  );
});

function CopyableMarkdown(props: MarkdownProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      className={jo(["vui vui-markdown-wrapper"])}
      style={{ position: "relative" }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {hovered && (
        <div style={{ position: "absolute", top: 4, right: 4, zIndex: 10 }}>
          <CopyButton data={props.md} size="sm" />
        </div>
      )}
      <MarkdownContent {...props} />
    </div>
  );
}

export const Markdown = ({ copyable, ...props }: MarkdownProps) => {
  if (!props.md) return null;
  return copyable ? <CopyableMarkdown {...props} /> : <MarkdownContent {...props} />;
};
