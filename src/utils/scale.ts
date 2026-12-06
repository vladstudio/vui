/** The steps of VUI's width and height scale: 0, 22px steps on a sparse ladder, and fractions of the container. */
export const SIZE_SCALE = [
  0,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  12,
  14,
  16,
  18,
  20,
  24,
  28,
  32,
  36,
  40,
  44,
  48,
  52,
  60,
  64,
  68,
  74,
  80,
  "third",
  "half",
  "full",
] as const;

const steps = new Set<unknown>(SIZE_SCALE);
const warned = new Set<string>();

/** Returns whether a value is on VUI's size scale. */
export const isOnScale = (value: unknown): value is (typeof SIZE_SCALE)[number] => steps.has(value);

/** Converts a valid size-scale value to its CSS length/percentage. */
export const scaleToCss = (value: (typeof SIZE_SCALE)[number]): string => {
  if (value === 0) return "0";
  if (value === "third") return "33.333%";
  if (value === "half") return "50%";
  if (value === "full") return "100%";
  return `${value * 22}px`;
};

/** Warns once per prop and value off the scale, which has no effect. Types catch it in TypeScript;
 *  this catches it in JavaScript callers. */
export const warnOffScale = (prop: string, value: unknown) => {
  if (value == null || steps.has(value)) return;
  const key = `${prop}=${String(value)}`;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(
    `VUI: ${key} is not on the size scale (${SIZE_SCALE.join(", ")}), so it has no effect.`,
  );
};
