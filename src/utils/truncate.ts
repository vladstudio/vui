const segmenter = new Intl.Segmenter();
const isSep = (c: string) => c === "/" || c === "\\";

export const splitMiddle = (text: string): [string, string] | null => {
  const seq: string | string[] = /[^\t\n\r -~]/.test(text)
    ? [...segmenter.segment(text)].map((s) => s.segment)
    : text;
  const len = seq.length;
  if (len < 4) return null;

  const clean = (i: number) => i > 0 && i < len && !/\s/.test(seq[i - 1]!) && !/\s/.test(seq[i]!);
  const cut = (i: number): [string, string] =>
    typeof seq === "string"
      ? [seq.slice(0, i), seq.slice(i)]
      : [seq.slice(0, i).join(""), seq.slice(i).join("")];

  // Keep trailing path/URL segment(s) when they fit; otherwise cap the tail so narrow boxes still show the start.
  const scheme = /^[a-z][a-z0-9+.-]*:\/\//i.exec(text);
  const minSep = scheme ? scheme[0].length : 1;
  let end = len;
  while (end > 1 && isSep(seq[end - 1]!)) end--;

  const maxPathTail = Math.min(24, Math.floor(len * 0.45));
  let sep = -1;
  for (let i = end - 1; i >= minSep; i--) {
    if (!isSep(seq[i]!)) continue;
    if (len - i > maxPathTail) break;
    if (!clean(i)) continue;
    sep = i;
    if (len - i >= 8) break;
  }
  if (sep !== -1) return cut(sep);

  const target = len - Math.min(16, Math.max(2, Math.floor(len * 0.35)));
  for (let d = 0; target + d < len || target - d > 0; d++) {
    if (clean(target + d)) return cut(target + d);
    if (d > 0 && clean(target - d)) return cut(target - d);
  }
  return null;
};
