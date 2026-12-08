// Era rules: a fact for graduation year Y must describe something actually
// taught or believed during that person's school years, never a later idea.
export const MODERN_ERA_START = 1900;

export function isModernEra(year: number): boolean {
  return year >= MODERN_ERA_START;
}

/** Years a graduate of `year` was in school (roughly the 12 years before). */
export function schoolWindow(year: number): { from: number; to: number } {
  return { from: year - 12, to: year };
}

/** A belief counts only if it was already documented by the graduation year. */
export function believedInTime(believedSince: unknown, graduationYear: number): boolean {
  if (typeof believedSince !== "number" || !Number.isFinite(believedSince)) return false;
  return believedSince <= graduationYear;
}
