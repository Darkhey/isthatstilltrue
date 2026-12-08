export interface OutdatedFact {
  category: string;
  fact: string;
  correction: string;
  yearDebunked: number;
  mindBlowingFactor: string;
  sourceUrl?: string;
  sourceName?: string;
  qualityScore?: number;
  confidenceLevel?: "high" | "medium" | "low";
  validation?: {
    isValid: boolean;
    confidenceScore: number;
    sources: string[];
    wikipediaContext?: string;
  };
}

export interface SavedFact extends OutdatedFact {
  id: string;
  country: string;
  graduationYear: string;
  savedAt: string;
}
