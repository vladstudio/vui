import type { SizePreset, SpacingPreset } from "../types";

const SEQUENCE: SizePreset[] = ["xs", "sm", "md", "lg", "xl"];

/** Returns the preset `steps` ahead in the sequence (xs→sm→md→lg→xl→xl),
 *  capped at `xl`. `none` and `2xl` have no next and pass through. */
export function nextPreset(preset: SpacingPreset, steps = 1): SpacingPreset {
  const idx = SEQUENCE.indexOf(preset as SizePreset);
  return idx === -1 ? preset : (SEQUENCE[Math.min(idx + steps, SEQUENCE.length - 1)] ?? preset);
}
