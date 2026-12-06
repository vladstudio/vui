/**
 * Scores `query`, minus its spaces, as a case-insensitive subsequence of `text`; -Infinity if it
 * isn't one. A character right after the previous match scores 3, at a word start 2, elsewhere 1.
 */
const fuzzyScore = (query: string, text: string) => {
  const haystack = text.toLowerCase();
  let score = 0;
  let previous = -1;
  for (const char of query.toLowerCase().replace(/\s+/g, "")) {
    const index = haystack.indexOf(char, previous + 1);
    if (index === -1) return Number.NEGATIVE_INFINITY;
    score += index === previous + 1 ? 3 : /[a-z0-9]/.test(haystack[index - 1] ?? "") ? 1 : 2;
    previous = index;
  }
  return score;
};

/** The items with a text that `query` matches, highest `rankOf` first, then best; ties keep their order. */
export const fuzzyFilter = <T>(
  items: T[],
  query: string,
  textsOf: (item: T) => string[],
  rankOf: (item: T) => number = () => 0,
) =>
  items
    .map((item) => ({
      item,
      rank: rankOf(item),
      score: Math.max(...textsOf(item).map((text) => fuzzyScore(query, text))),
    }))
    .filter(({ score }) => score > Number.NEGATIVE_INFINITY)
    .sort((a, b) => b.rank - a.rank || b.score - a.score)
    .map(({ item }) => item);
