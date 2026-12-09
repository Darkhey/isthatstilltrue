import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import type { OutdatedFact, SavedFact } from "@/types/facts";

const STORAGE_KEY = "isthatstilltrue.saved-facts.v1";
const MAX_SAVED_FACTS = 100;

const savedFactSchema = z.object({
  id: z.string().uuid(),
  category: z.string().min(1).max(100),
  fact: z.string().min(1).max(2000),
  correction: z.string().min(1).max(5000),
  yearDebunked: z.number().int().min(0).max(2200),
  mindBlowingFactor: z.string().max(3000),
  sourceUrl: z.string().url().max(2000).optional(),
  sourceName: z.string().max(500).optional(),
  qualityScore: z.preprocess(
    (v) => (v && typeof v === "object" && "overall" in v ? (v as { overall: unknown }).overall : v),
    z.number().min(0).max(1).optional(),
  ).catch(undefined),
  confidenceLevel: z.enum(["high", "medium", "low"]).optional(),
  country: z.string().min(1).max(100),
  graduationYear: z.string().regex(/^\d{1,4}$/),
  savedAt: z.string().datetime(),
});

const readSavedFacts = (): SavedFact[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const raw: unknown = JSON.parse(stored);
    if (!Array.isArray(raw)) return [];
    // Keep every valid entry; one bad item must never wipe the whole collection.
    return raw.slice(0, MAX_SAVED_FACTS).flatMap((item) => {
      const parsed = savedFactSchema.safeParse(item);
      return parsed.success ? [parsed.data as SavedFact] : [];
    });
  } catch {
    return [];
  }
};

export const useSavedFacts = () => {
  const [savedFacts, setSavedFacts] = useState<SavedFact[]>(readSavedFacts);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedFacts));
    } catch {
      // Saving remains available for this session when browser storage is unavailable.
    }
  }, [savedFacts]);

  const isFactSaved = useCallback((fact: OutdatedFact, country: string, graduationYear: string) => (
    savedFacts.some((saved) => (
      saved.fact === fact.fact &&
      saved.country === country &&
      saved.graduationYear === graduationYear
    ))
  ), [savedFacts]);

  const toggleFact = useCallback((fact: OutdatedFact, country: string, graduationYear: string) => {
    setSavedFacts((current) => {
      const exists = current.some((saved) => (
        saved.fact === fact.fact &&
        saved.country === country &&
        saved.graduationYear === graduationYear
      ));

      if (exists) {
        return current.filter((saved) => !(
          saved.fact === fact.fact &&
          saved.country === country &&
          saved.graduationYear === graduationYear
        ));
      }

      const savedFact: SavedFact = {
        ...fact,
        qualityScore: savedFactSchema.shape.qualityScore.parse((fact as { qualityScore?: unknown }).qualityScore),
        id: crypto.randomUUID(),
        country,
        graduationYear,
        savedAt: new Date().toISOString(),
      };

      return [savedFact, ...current].slice(0, MAX_SAVED_FACTS);
    });
  }, []);

  const removeFact = useCallback((id: string) => {
    setSavedFacts((current) => current.filter((fact) => fact.id !== id));
  }, []);

  return { savedFacts, isFactSaved, toggleFact, removeFact };
};
