// Locality rules: modern fact sets must feel specific to the chosen country
// and to the years that person was actually in school.

const COUNTRY_ALIASES: Record<string, string[]> = {
  USA: ["usa", "u.s.", "united states", "america", "american"],
  "United Kingdom": ["uk", "britain", "british", "england", "english", "scotland"],
  Germany: ["germany", "german", "west german", "east german", "gdr", "frg"],
};

const DEMONYM_SUFFIXES = ["", "n", "an", "ian", "ese", "ish", "i"];

/** Words that tie a text to the chosen country. */
export function countryTerms(country: string): string[] {
  const base = country.toLowerCase().trim();
  const stem = base.replace(/(a|ia|y|e)$/, "");
  const terms = new Set<string>([base, ...(COUNTRY_ALIASES[country] ?? [])]);
  if (stem.length >= 4) for (const s of DEMONYM_SUFFIXES) terms.add(stem + s);
  return [...terms];
}

export interface LocalFields {
  fact?: string;
  correction?: string;
  whyThisPlaceAndTime?: string;
}

/** True when the fact names the country, its people or explains the local link. */
export function isLocal(fact: LocalFields, country: string): boolean {
  const text = `${fact.fact ?? ""} ${fact.correction ?? ""} ${fact.whyThisPlaceAndTime ?? ""}`.toLowerCase();
  return countryTerms(country).some((t) => new RegExp(`(^|[^a-z])${t.replace(/[.]/g, "\\.")}([^a-z]|$)`).test(text));
}

/** A correction must come after the person's school years began, else nobody taught it. */
export function debunkedAfterSchoolStart(yearDebunked: number, graduationYear: number): boolean {
  return yearDebunked > graduationYear - 12 && yearDebunked > graduationYear;
}

const STOP = new Set(["the","and","that","was","were","with","from","this","have","into","your","only","they","their","what","when","about","still","actually","really","just","been","than","more","because"]);

/** Short topic fingerprint used to spot the same myth across fact sets. */
export function topicKey(text: string): string[] {
  return [...new Set(text.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w.length > 3 && !STOP.has(w)))];
}

export function sameTopic(a: string, b: string): boolean {
  const ka = topicKey(a), kb = new Set(topicKey(b));
  if (!ka.length || !kb.size) return false;
  const shared = ka.filter((w) => kb.has(w)).length;
  return shared / Math.min(ka.length, kb.size) >= 0.5;
}

/** How many other stored fact sets already contain this myth. */
export function repeatCount(fact: string, otherSets: string[][]): number {
  return otherSets.filter((set) => set.some((f) => sameTopic(fact, f))).length;
}

export const MAX_REPEATS = 3;
export const MIN_LOCAL_FACTS = 5;
