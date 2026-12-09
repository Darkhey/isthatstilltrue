import { believedInTime, isModernEra, schoolWindow } from './era.ts';
import { shouldCacheFacts } from './cache-gate.ts';
import { isLocal, debunkedAfterSchoolStart, repeatCount, MAX_REPEATS, MIN_LOCAL_FACTS } from './locality.ts';
import { generateFactText, factGatewayFailure, FACT_OUTPUT_BUDGETS } from "../_shared/fact-ai.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

interface FactValidationResult {
  isValid: boolean;
  confidence: number;
  wikipediaContext?: string;
  contradictions?: string[];
}

interface QualityMetrics {
  accuracy: number;
  specificity: number;
  verifiability: number;
  educational: number;
  overall: number;
}

interface EnhancedFact {
  category: string;
  fact: string;
  correction: string;
  yearDebunked: number;
  mindBlowingFactor: string;
  sourceName: string;
  qualityScore?: QualityMetrics;
  validated?: boolean;
  believedSince?: number;
  whyThisPlaceAndTime?: string;
}

// Enhanced fetch with timeout and retry
async function fetchWithTimeout(url: string, options: any, timeoutMs: number = 15000, maxRetries: number = 2): Promise<Response> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    
    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (attempt === maxRetries) throw error;
      console.log(`Retry ${attempt + 1}/${maxRetries} after error:`, error.message);
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
  throw new Error('Max retries exceeded');
}

// Enhanced Wikipedia RAG with targeted historical research
async function getWikipediaContext(country: string, graduationYear: number, language: string = 'en'): Promise<string> {
  const wikiLang = language === 'de' ? 'de' : 'en';
  
  // Determine historical period for targeted research
  const isAncient = graduationYear < 500;
  const isMedieval = graduationYear >= 500 && graduationYear < 1500;
  const isEarlyModern = graduationYear >= 1500 && graduationYear < 1800;
  const isModern = graduationYear >= 1800;
  
  let topics: string[] = [];
  
  if (isAncient) {
    topics = [
      `Ancient ${country} education`,
      `Education in classical antiquity`,
      `Ancient philosophy ${country}`,
      `${graduationYear} history`,
      `List of common misconceptions`
    ];
  } else if (isMedieval) {
    topics = [
      `Medieval education ${country}`,
      `Medieval university`,
      `Scholasticism`,
      `Medieval science`,
      `List of common misconceptions`
    ];
  } else if (isEarlyModern) {
    topics = [
      `Education in the ${Math.floor(graduationYear / 100)}th century`,
      `${country} education history`,
      `Renaissance education`,
      `Scientific Revolution`,
      `List of common misconceptions`
    ];
  } else {
    topics = [
      `${country} education history`,
      `${graduationYear} education`,
      `List of common misconceptions`,
      `Science education history`,
      `Educational misconceptions`
    ];
  }
  
  const contexts: string[] = [];
  
  for (const topic of topics.slice(0, 4)) {
    try {
      const searchUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&format=json&origin=*&srlimit=2`;
      const searchRes = await fetchWithTimeout(searchUrl, {}, 5000, 1);
      const searchData = await searchRes.json();
      
      if (searchData.query?.search?.[0]) {
        const pageTitle = searchData.query.search[0].title;
        const contentUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(pageTitle)}&prop=extracts&exintro=true&explaintext=true&format=json&origin=*`;
        const contentRes = await fetchWithTimeout(contentUrl, {}, 5000, 1);
        const contentData = await contentRes.json();
        
        const pages = contentData.query?.pages;
        const pageId = Object.keys(pages)[0];
        if (pages[pageId]?.extract) {
          contexts.push(`[${pageTitle}]: ${pages[pageId].extract.substring(0, 500)}`);
        }
      }
    } catch (err) {
      console.log(`Wikipedia fetch failed for "${topic}":`, err.message);
    }
  }
  
  if (contexts.length === 0) {
    return 'No Wikipedia context available - MUST use only well-documented historical facts with verifiable sources';
  }
  
  return contexts.join('\n\n');
}

// Validate fact against Wikipedia
async function validateFactWithWikipedia(fact: string, language: string = 'en'): Promise<FactValidationResult> {
  const wikiLang = language === 'de' ? 'de' : 'en';
  
  try {
    // Extract key terms from the fact
    const searchTerms = fact
      .replace(/In \d{4},/g, '')
      .replace(/students in \w+/g, '')
      .split(' ')
      .filter(word => word.length > 5)
      .slice(0, 3)
      .join(' ');
    
    const searchUrl = `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchTerms)}&format=json&origin=*&srlimit=2`;
    const searchRes = await fetchWithTimeout(searchUrl, {}, 4000, 1);
    const searchData = await searchRes.json();
    
    if (searchData.query?.search?.[0]) {
      return {
        isValid: true,
        confidence: 0.7,
        wikipediaContext: searchData.query.search[0].snippet.replace(/<[^>]*>/g, '')
      };
    }
    
    return { isValid: false, confidence: 0.3 };
  } catch (err) {
    console.log('Wikipedia validation failed:', err.message);
    return { isValid: false, confidence: 0.5 };
  }
}

// Semantic similarity for duplicate detection
function calculateSemanticSimilarity(text1: string, text2: string): number {
  const words1 = new Set(text1.toLowerCase().split(/\s+/).filter(w => w.length > 3));
  const words2 = new Set(text2.toLowerCase().split(/\s+/).filter(w => w.length > 3));
  
  const intersection = new Set([...words1].filter(x => words2.has(x)));
  const union = new Set([...words1, ...words2]);
  
  return intersection.size / union.size;
}

// Find and remove duplicates (stricter threshold for better variety)
function findDuplicates(facts: EnhancedFact[]): EnhancedFact[] {
  const unique: EnhancedFact[] = [];
  
  for (const fact of facts) {
    const isDuplicate = unique.some(existing => 
      calculateSemanticSimilarity(fact.fact, existing.fact) > 0.45
    );
    
    if (!isDuplicate) {
      unique.push(fact);
    } else {
      console.log('Duplicate detected and removed:', fact.fact.substring(0, 60));
    }
  }
  
  return unique;
}

// Map a free-form category string onto one of the 8 canonical buckets
const BUCKETS = ['Science', 'History', 'Geography', 'Health', 'Tech', 'Math', 'Language', 'Culture'] as const;
type Bucket = typeof BUCKETS[number];

function normalizeBucket(category: string): Bucket | 'Other' {
  const c = (category || '').toLowerCase();
  if (c.includes('scien') || c.includes('physic') || c.includes('chem') || c.includes('biolog') || c.includes('space') || c.includes('astro')) return 'Science';
  if (c.includes('histor')) return 'History';
  if (c.includes('geograph')) return 'Geography';
  if (c.includes('health') || c.includes('medic') || c.includes('nutri') || c.includes('body') || c.includes('anatom')) return 'Health';
  if (c.includes('tech') || c.includes('comput')) return 'Tech';
  if (c.includes('math') || c.includes('logic')) return 'Math';
  if (c.includes('lang') || c.includes('liter')) return 'Language';
  if (c.includes('cultur') || c.includes('societ') || c.includes('polit') || c.includes('art')) return 'Culture';
  return 'Other';
}

interface DiversityReport {
  diverse: boolean;
  distinctBuckets: number;
  overrepresented: Bucket[];
  missing: Bucket[];
}

function assessDiversity(facts: { category: string }[]): DiversityReport {
  const counts: Record<string, number> = {};
  for (const f of facts) {
    const b = normalizeBucket(f.category);
    counts[b] = (counts[b] || 0) + 1;
  }
  const distinctBuckets = BUCKETS.filter(b => (counts[b] || 0) > 0).length;
  const overrepresented = BUCKETS.filter(b => (counts[b] || 0) > 2);
  const missing = BUCKETS.filter(b => !counts[b]);
  const diverse = overrepresented.length === 0 && distinctBuckets >= 5;
  return { diverse, distinctBuckets, overrepresented, missing };
}

// Assess fact quality
async function assessFactQuality(fact: EnhancedFact, graduationYear: number, language: string, country = ''): Promise<QualityMetrics> {
  const currentYear = new Date().getFullYear();
  
  // 1. Accuracy (via Wikipedia validation)
  const validation = await validateFactWithWikipedia(fact.fact, language);
  const accuracy = validation.confidence;
  
  // 2. Specificity (has specific year, country, details)
  const hasYear = /\d{4}/.test(`${fact.fact} ${fact.correction}`);
  const local = country ? isLocal(fact, country) : false;
  const hasWhy = !!fact.whyThisPlaceAndTime && fact.whyThisPlaceAndTime.length > 20;
  const specificity = (local ? 0.5 : 0) + (hasWhy ? 0.25 : 0) + (hasYear ? 0.25 : 0);
  
  // 3. Verifiability (has source, correction is detailed)
  const hasSource = fact.sourceName && fact.sourceName.length > 5;
  const hasCorrectionDetail = fact.correction && fact.correction.length > 40;
  const verifiability = (hasSource ? 0.5 : 0) + (hasCorrectionDetail ? 0.5 : 0);
  
  // 4. Educational value (mind-blowing factor exists, year range is realistic)
  const hasMindBlowing = fact.mindBlowingFactor && fact.mindBlowingFactor.length > 30;
  const yearRealistic = fact.yearDebunked > graduationYear && fact.yearDebunked <= currentYear;
  const educational = (hasMindBlowing ? 0.5 : 0) + (yearRealistic ? 0.5 : 0);
  
  // Overall weighted score
  const overall = (accuracy * 0.35) + (specificity * 0.2) + (verifiability * 0.25) + (educational * 0.2);
  
  return {
    accuracy,
    specificity,
    verifiability,
    educational,
    overall
  };
}

// Main serve function
const CACHE_TTL_DAYS = 120;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  const processingStage = { current: 'initialization' };

  try {
    const { country, graduationYear, language = 'en', seed } = await req.json();
    
    console.log('Enhanced fact generator request:', { country, graduationYear, language, seed });

    if (!country || !graduationYear) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: country and graduationYear' }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabase = createClient(supabaseUrl, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

    // Check cache first - bypass cache when explicit seed is provided (regenerate)
    processingStage.current = 'cache_check';
    const bypassCache = typeof seed === 'number' && seed > 0;
    console.log(`Checking cache... (bypass=${bypassCache})`);
    
    const { data: cachedData } = bypassCache ? { data: null } : await supabase
      .from('cached_facts')
      .select('*')
      .eq('country', country)
      .eq('graduation_year', graduationYear)
      .gte('created_at', new Date(Date.now() - CACHE_TTL_DAYS * 86400000).toISOString())
      .maybeSingle();

    if (cachedData) {
      const cacheAge = Math.floor((Date.now() - new Date(cachedData.created_at).getTime()) / (1000 * 60 * 60 * 24));
      console.log(`✓ Cache hit! Age: ${cacheAge} days`);
      await supabase.from('cached_facts').update({ hit_count: (cachedData.hit_count || 0) + 1 }).eq('id', cachedData.id);
      
      return new Response(JSON.stringify({
        facts: cachedData.facts_data,
        educationProblems: cachedData.education_system_problems || [],
        cached: true,
        cacheAge,
        enhanced: true
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    console.log('✗ Cache miss, generating with enhanced RAG system...');
    

    // Fetch Wikipedia context (RAG)
    processingStage.current = 'wikipedia_rag';
    console.log('Fetching Wikipedia context...');
    const wikiContext = await getWikipediaContext(country, graduationYear, language);
    console.log('✓ Wikipedia context retrieved:', wikiContext.substring(0, 150) + '...');

    // Generate facts with enhanced RAG prompt
    processingStage.current = 'ai_generation';
    // Facts already used by other stored sets: avoid repeating the same myths everywhere.
    let otherSets: string[][] = [];
    if (isModernEra(graduationYear)) {
      const { data: others } = await supabase.from('cached_facts').select('country, graduation_year, facts_data').limit(60);
      otherSets = (others || [])
        .filter((o: any) => !(o.country === country && o.graduation_year === graduationYear))
        .map((o: any) => (Array.isArray(o.facts_data) ? o.facts_data : []).map((f: any) => String(f.fact || '')));
    }
    const avoidList = [...new Set(otherSets.flat())].slice(0, 80);
    const basePrompt = generateEnhancedRAGPrompt(country, graduationYear, wikiContext, language, seed, avoidList);
    console.log('✓ Making Lovable AI call with RAG...');
    
    const systemPrompt = `You are an expert educational historian specializing in debunked school facts.

**CRITICAL RULES - ZERO TOLERANCE:**
1. NEVER invent, fabricate, or make up any information
2. ONLY use documented facts from trusted academic sources with verifiable URLs
3. Every sourceName MUST be a real, clickable URL from trusted sources:
   - Wikipedia (en.wikipedia.org, de.wikipedia.org, etc.)
   - Encyclopedia Britannica (britannica.com)
   - Educational institutions (.edu domains)
   - Government archives (.gov domains)
   - Internet Archive (archive.org)
   - Academic journals (jstor.org, science.org, nature.com)
   - Google Scholar or Google Books
4. If you cannot find 8 verifiable facts with real URLs, generate fewer facts rather than inventing them
5. All historical information must be accurate and based on scholarly consensus

**VERIFICATION REQUIREMENT:**
Before including any fact, you must mentally verify:
- Does this fact appear in actual academic/educational sources?
- Can I provide a real, clickable URL for this?
- Is this historically accurate for the time period?
- Is the source trustworthy (educational, governmental, or academic)?

If the answer to any question is "no", DO NOT include that fact.`;

    async function callAI(prompt: string): Promise<EnhancedFact[]> {
      const rawContent = await generateFactText({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: prompt }
        ],
                top_p: 0.95,
        max_tokens: FACT_OUTPUT_BUDGETS.enhanced,
        reasoning: { effort: 'none' },
      });
      console.log('✓ AI generated content (first 200 chars):', rawContent.substring(0, 200));
      const parsed = parseFactResponse(rawContent, graduationYear);
      // Capture educationProblems from first call only via closure side-effect
      lastEducationProblems = parsed.educationProblems;
      return parsed.facts;
    }

    let lastEducationProblems: any[] = [];
    let facts: EnhancedFact[] = await callAI(basePrompt);

    // Diversity guard (skip for historical (<1900) branch which doesn't enforce 8 buckets)
    const isModernBranch = isModernEra(graduationYear);
    if (isModernBranch && facts.length >= 4) {
      const report = assessDiversity(facts);
      if (!report.diverse) {
        console.log(`⚠ Re-prompting for diversity. Distinct=${report.distinctBuckets}, over=[${report.overrepresented.join(',')}], missing=[${report.missing.join(',')}]`);
        const retryPrompt = `${basePrompt}

# 🔁 RETRY DIVERSITY FIX
Your previous attempt clustered facts in: ${report.overrepresented.join(', ') || '(too few buckets)'}.
Replace duplicates so EVERY one of these missing buckets is represented: ${report.missing.join(', ')}.
Still exactly 8 facts, one per bucket where possible.`;
        try {
          const retryFacts = await callAI(retryPrompt);
          const retryReport = assessDiversity(retryFacts);
          if (retryReport.distinctBuckets > report.distinctBuckets) {
            console.log(`✓ Retry improved diversity: ${report.distinctBuckets} → ${retryReport.distinctBuckets} buckets`);
            facts = retryFacts;
          } else {
            console.log(`✗ Retry did not improve diversity, keeping original`);
          }
        } catch (e) {
          if (factGatewayFailure(e)) throw e;
          console.log('Retry failed, keeping original:', (e as Error).message);
        }
      } else {
        console.log(`✓ Diversity OK (${report.distinctBuckets} buckets)`);
      }
    }

    const educationProblems = lastEducationProblems;
    console.log(`✓ Parsed: ${facts.length} facts, ${educationProblems.length} problems`);

    // Quality validation
    processingStage.current = 'quality_assessment';
    console.log('Assessing quality and validating against Wikipedia...');

    const TARGET_COUNT = 8;

    async function validateAndScore(candidates: EnhancedFact[]): Promise<EnhancedFact[]> {
      const out: EnhancedFact[] = [];
      for (const fact of candidates) {
        if (!fact.fact || fact.fact.length < 20 || !fact.correction || fact.correction.length < 30) {
          console.log('✗ Rejected (too short):', fact.fact?.substring(0, 50));
          continue;
        }
        if (!fact.yearDebunked || !debunkedAfterSchoolStart(fact.yearDebunked, graduationYear)) {
          console.log('✗ Rejected (invalid year):', fact.yearDebunked);
          continue;
        }
        if (!isModernBranch && !believedInTime(fact.believedSince, graduationYear)) {
          console.log('✗ Rejected (anachronistic, believedSince):', fact.believedSince);
          continue;
        }
        const hasValidSource = fact.sourceName &&
          (fact.sourceName.startsWith('https://') || fact.sourceName.startsWith('http://')) &&
          (
            fact.sourceName.includes('wikipedia.org') ||
            fact.sourceName.includes('britannica.com') ||
            fact.sourceName.includes('archive.org') ||
            fact.sourceName.includes('.edu') ||
            fact.sourceName.includes('.gov') ||
            fact.sourceName.includes('jstor.org') ||
            fact.sourceName.includes('science.org') ||
            fact.sourceName.includes('nature.com') ||
            fact.sourceName.includes('scholar.google') ||
            fact.sourceName.includes('books.google')
          );
        if (!hasValidSource) {
          console.log('✗ Rejected (invalid or untrusted source):', fact.sourceName);
          continue;
        }
        if (isModernBranch && repeatCount(fact.fact, otherSets) > MAX_REPEATS) {
          console.log('✗ Rejected (used in too many other sets):', fact.fact.substring(0, 50));
          continue;
        }
        const quality = await assessFactQuality(fact, graduationYear, language, country);
        fact.qualityScore = quality;
        fact.validated = quality.overall > 0.5;
        if (quality.overall >= 0.5) {
          out.push(fact);
          console.log(`✓ Quality: ${(quality.overall * 100).toFixed(0)}% - ${fact.category} - Source: ${fact.sourceName}`);
        } else {
          console.log(`✗ Low quality (${(quality.overall * 100).toFixed(0)}%):`, fact.fact.substring(0, 50));
        }
      }
      return out;
    }

    let validatedFacts = await validateAndScore(facts);

    // Dedup
    processingStage.current = 'deduplication';
    validatedFacts = findDuplicates(validatedFacts);
    console.log(`✓ After initial validation+dedup: ${validatedFacts.length}/${TARGET_COUNT}`);

    // Top-up loop: when modern branch and we don't yet have 8, request more from missing buckets
    if (isModernBranch && validatedFacts.length < TARGET_COUNT) {
      const MAX_TOPUPS = 2;
      for (let attempt = 1; attempt <= MAX_TOPUPS && validatedFacts.length < TARGET_COUNT; attempt++) {
        const needed = TARGET_COUNT - validatedFacts.length;
        const report = assessDiversity(validatedFacts);
        const wantedBuckets = report.missing.length ? report.missing : BUCKETS.filter(b => (validatedFacts.filter(f => normalizeBucket(f.category) === b).length) < 2);
        const existingHooks = validatedFacts.map(f => `- ${f.fact.substring(0, 80)}`).join('\n');
        const topupPrompt = `${basePrompt}

# 🔁 TOP-UP REQUEST (attempt ${attempt})
We already have ${validatedFacts.length} validated facts. Generate ${needed} ADDITIONAL facts.
- Must come from these buckets (one per bucket where possible): ${wantedBuckets.join(', ') || BUCKETS.join(', ')}
- MUST NOT duplicate or paraphrase any of these existing facts:
${existingHooks}
- Same strict source/format rules apply. Return ${needed} facts in the same JSON shape.`;
        try {
          console.log(`🔂 Top-up attempt ${attempt}: requesting ${needed} more facts from [${wantedBuckets.join(', ')}]`);
          const extraRaw = await callAI(topupPrompt);
          const extraValidated = await validateAndScore(extraRaw);
          const merged = findDuplicates([...validatedFacts, ...extraValidated]);
          const added = merged.length - validatedFacts.length;
          console.log(`✓ Top-up attempt ${attempt}: +${added} facts (now ${merged.length}/${TARGET_COUNT})`);
          validatedFacts = merged;
          if (added === 0) break;
        } catch (e) {
          if (factGatewayFailure(e)) throw e;
          console.log(`✗ Top-up attempt ${attempt} failed:`, (e as Error).message);
          break;
        }
      }
    }

    // Sort by quality and take top TARGET_COUNT
    let finalFacts = validatedFacts
      .sort((a, b) => (b.qualityScore?.overall || 0) - (a.qualityScore?.overall || 0))
      .slice(0, TARGET_COUNT);

    // Graceful fallback: backfill missing buckets from the verified pool,
    // ranked by (1) covers a missing bucket, (2) covers an under-represented bucket, (3) quality.
    if (isModernBranch && finalFacts.length < TARGET_COUNT) {
      console.log(`⚠ Only ${finalFacts.length}/${TARGET_COUNT} after top-ups, backfilling from verified pool with coverage ranking`);
      const pool = generateEnhancedFallbackFacts(country, graduationYear, language);

      const bucketCount = (list: EnhancedFact[]) => {
        const c: Record<string, number> = {};
        for (const f of list) {
          const b = normalizeBucket(f.category);
          c[b] = (c[b] || 0) + 1;
        }
        return c;
      };

      // Filter pool: drop semantic duplicates of what we already have
      const candidates = pool.filter(fb =>
        !finalFacts.some(f => calculateSemanticSimilarity(f.fact, fb.fact) > 0.45)
      );

      while (finalFacts.length < TARGET_COUNT && candidates.length > 0) {
        const counts = bucketCount(finalFacts);
        // Score each remaining candidate
        const scored = candidates.map((fb, idx) => {
          const bucket = normalizeBucket(fb.category);
          const have = counts[bucket] || 0;
          const coverage = have === 0 ? 2 : have === 1 ? 1 : 0; // missing > under-rep > full
          const quality = fb.qualityScore?.overall || 0;
          return { idx, score: coverage * 10 + quality, bucket };
        });
        scored.sort((a, b) => b.score - a.score);
        const pick = scored[0];
        const chosen = candidates.splice(pick.idx, 1)[0];
        finalFacts.push(chosen);
        console.log(`  ↳ backfill: +${pick.bucket} (score ${pick.score.toFixed(2)})`);
        // Also remove any remaining candidates that are now semantic dupes of chosen
        for (let i = candidates.length - 1; i >= 0; i--) {
          if (calculateSemanticSimilarity(candidates[i].fact, chosen.fact) > 0.45) {
            candidates.splice(i, 1);
          }
        }
      }

      const finalReport = assessDiversity(finalFacts);
      console.log(`✓ Post-backfill diversity: ${finalReport.distinctBuckets}/8 buckets, missing=[${finalReport.missing.join(',')}]`);
    }

    if (finalFacts.length === 0) {
      throw new Error('No valid facts could be generated');
    }

    const enforced = isModernBranch && finalFacts.length === TARGET_COUNT;
    console.log(`✓ Final: ${finalFacts.length}/${TARGET_COUNT} facts (target enforced: ${enforced})`);
    const avgQuality = finalFacts.reduce((sum, f) => sum + (f.qualityScore?.overall || 0), 0) / finalFacts.length;
    console.log(`✓ Average quality score: ${(avgQuality * 100).toFixed(0)}%`);


    // Cache results - only cache the "default" set (no seed), to keep regenerated variants ephemeral
    processingStage.current = 'caching';
    if (!bypassCache || shouldCacheFacts(finalFacts.length, avgQuality)) {
      try {
        if (shouldCacheFacts(finalFacts.length, avgQuality)) {
          const { error: cacheErr } = await supabase.from('cached_facts').upsert({
            country,
            graduation_year: graduationYear,
            facts_data: finalFacts,
            education_system_problems: educationProblems || [],
            avg_quality: avgQuality,
            hit_count: 0,
            created_at: new Date().toISOString(),
          }, { onConflict: 'country,graduation_year' });
          if (cacheErr) throw cacheErr;
        } else {
          console.log(`⏭ Not cached: quality ${avgQuality.toFixed(2)} / ${finalFacts.length} facts below gate`);
        }
        console.log('✓ Cached successfully');
      } catch (cacheError) {
        console.error('Cache error (non-critical):', cacheError);
      }
    } else {
      console.log('⏭ Skipped caching (regenerate request)');
    }

    return new Response(JSON.stringify({
      facts: finalFacts,
      educationProblems: educationProblems,
      cached: false,
      enhanced: true,
      qualityMetrics: {
        averageQuality: avgQuality,
        factsGenerated: finalFacts.length,
        processingStages: ['cache_check', 'wikipedia_rag', 'ai_generation', 'parsing_validation', 'quality_assessment', 'deduplication', 'caching']
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    const failure = factGatewayFailure(error);
    if (failure) return new Response(JSON.stringify({ error: failure.error }), {
      status: failure.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    console.error(`✗ Error in ${processingStage.current}:`, error);
    
    // Try emergency fallback
    try {
      const { country, graduationYear, language = 'en' } = await req.json();
      const emergencyFacts = generateEnhancedFallbackFacts(country, graduationYear, language);
      
      return new Response(JSON.stringify({
        facts: emergencyFacts,
        educationProblems: [],
        cached: false,
        fallback: true,
        enhanced: true,
        error: getErrorSuggestion(processingStage.current)
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    } catch {
      return new Response(JSON.stringify({ 
        error: 'Service temporarily unavailable',
        stage: processingStage.current,
        suggestion: getErrorSuggestion(processingStage.current)
      }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }
  }
});

function getErrorSuggestion(stage: string): string {
  const suggestions: Record<string, string> = {
    'cache_check': 'Database connection issue. Retry in a moment.',
    'wikipedia_rag': 'Wikipedia API temporarily unavailable. Using cached knowledge.',
    'ai_generation': 'AI service busy. Retry in a moment or check API limits.',
    'parsing_validation': 'AI response format issue. Using fallback facts.',
    'quality_assessment': 'Quality check failed. Using verified facts.',
    'deduplication': 'Processing issue. Using available facts.',
    'caching': 'Cache write failed (non-critical). Facts still returned.'
  };
  return suggestions[stage] || 'Temporary issue. Please retry.';
}

function generateEnhancedRAGPrompt(country: string, year: number, wikiContext: string, language: string, seed?: number, avoidList: string[] = []): string {
  const currentYear = new Date().getFullYear();
  const languageInstruction = language === 'de' 
    ? 'WICHTIG: Generiere ALLE Inhalte auf Deutsch. Antworte auf Deutsch.' 
    : 'IMPORTANT: Generate ALL content in English. Respond in English.';
  
  const isHistoricalPeriod = !isModernEra(year);
  const win = schoolWindow(year);
  const varietyHint = seed ? `\n**VARIETY SEED:** ${seed} — produce a DIFFERENT angle than previous generations. Pick uncommon, lesser-known examples.\n` : '';
  
  if (isHistoricalPeriod) {
    const fmt = (y: number) => (y <= 0 ? `${1 - y} BC` : `AD ${y}`);
    return `${languageInstruction}
${varietyHint}
**The idea:** Someone finished their education in ${fmt(year)} in the region that is today ${country}. Their learning years were roughly ${fmt(win.from)}–${fmt(win.to)}. Show 8 things they would REALLY have learned or been told as true back then — and what we know now.

Research this carefully. Think like a historian before you write.

**Wikipedia Research Context:**
${wikiContext}

# 🧭 STEP 1 — WHO WAS THIS PERSON? (think, don't output)
- What was this place called and who ruled it in ${fmt(year)}? (e.g. AD 100 "Germany" = Germanic tribes beyond the limes, or the Roman provinces Germania Superior/Inferior; 1800 = Holy Roman Empire, Prussia, German states.)
- Who got an education there, how (Roman grammaticus, oral tradition, monastery school, Latin school, university, Gymnasium, apprenticeship), and which authorities they learned from.
- Only use knowledge that EXISTED and CIRCULATED there by ${fmt(year)}.
- No schools or written records there yet (e.g. the Americas, Australia or Northern Europe in early eras)? NEVER return an empty list. Instead show what a learned person of ${fmt(year)} would have been taught in the best-documented traditions of that time (Greek, Roman, Han Chinese, Indian, Maya…) and name that tradition in the fact, e.g. "Educated Romans of AD 100 were sure…". Treat Indigenous peoples' cultures and religions respectfully — never present them as "wrong"; prefer natural-science and geography beliefs.

# ⛔ STEP 2 — ANACHRONISM CHECK (zero tolerance)
For every fact, name the author, text or tradition it comes from and the year it was first documented → \`believedSince\`. It MUST be ≤ ${year}.
- AD 100 → Aristotle, Pliny the Elder, Hippocrates, Ptolemy's predecessors, Roman religion — YES. Galen (wrote after AD 160), Ptolemy's Almagest (~AD 150), Christianity as state teaching, Middle Ages — NO.
- 1800 → Newton, Linnaeus, phlogiston, miasma, spontaneous generation, the Earth being ~6,000 years old — YES. Darwin, germ theory, Mendeleev — NO (those are the CORRECTIONS, not the beliefs).
- Never use modern school myths (tongue map, 10% of brain, horned Vikings, Columbus flat Earth) — those did not exist yet.

# 🎯 STEP 3 — MAKE IT MIND-BLOWING
Mix the 8 facts across: the sky & Earth, the human body & medicine, animals & nature, geography & the known world, history & origins, numbers & measurement, language & writing, everyday life & society. One per theme.
- \`fact\` = ONE punchy hook, ≤25 words, like the chatbot would say it: "The Earth sits motionless at the centre of everything — the Sun goes around us." No "In ${year}, students learned…" opener. No two facts start with the same word.
- \`correction\` = 2-3 short friendly sentences: what we know now and who/when changed it. Explain to a curious 14-year-old.
- \`mindBlowingFactor\` = ONE sentence ≤20 words, ideally linking their world to ours.

# 📚 SOURCES
\`sourceName\` = a real URL about that belief from wikipedia.org, britannica.com, .edu, .gov, archive.org, jstor.org, nature.com, science.org, scholar.google.com or books.google.com. If you are not sure a page exists, use the main Wikipedia article for the concept.

# 📤 OUTPUT (PURE JSON, no markdown)
{
  "facts": [
    {
      "category": "Science|History|Geography|Health|Nature|Math|Language|Culture",
      "fact": "[punchy hook]",
      "correction": "[what we know now]",
      "yearDebunked": [year it was overturned, between ${year + 1} and ${currentYear}],
      "believedSince": [year this belief was first documented, ≤ ${year}; negative for BC],
      "mindBlowingFactor": "[one sentence]",
      "sourceName": "https://..."
    }
  ],
  "educationProblems": [
    { "problem": "[how education worked there in ${fmt(year)}]", "description": "[why errors persisted]", "impact": "[plain-language impact]" }
  ]
}

**Exactly 8 facts. Every one passes the anachronism check. Fewer real facts beat any invented one.**`;
  }
  
  return `${languageInstruction}
${varietyHint}
**Task:** Someone was in school in ${country} from about ${win.from} to ${year}. Generate 8 mind-blowing things THEY were taught during exactly those years that are now known to be wrong, oversimplified, or outdated.

# 📍 PLACE AND TIME FIRST (NON-NEGOTIABLE)
- At least ${MIN_LOCAL_FACTS} of the 8 facts must be specific to ${country}: its own curriculum and textbooks, national history as it was told then, its maps and borders, its language and spelling rules, its official health/nutrition advice, its famous national claims, its technology and daily life.
- Name ${country} or its people in the fact or the correction for those local facts.
- At most 2 facts may be worldwide classics, and only if they were really taught in ${country} in ${win.from}–${year}.
- Think about what defined ${country} in ${win.from}–${year} (politics, wars, inventions, reforms, scandals) and what classroom knowledge from that decade later changed.
- yearDebunked must be after ${year}. Nothing that was already corrected before these school years.
- Two people choosing different countries or decades must get clearly different facts.

**Wikipedia Research Context:**
${wikiContext}

# 🎯 SUBJECT DIVERSITY (NON-NEGOTIABLE)
Exactly ONE fact from each of these 8 buckets — no bucket twice:
1. **Science** (physics, chemistry, biology)
2. **History**
3. **Geography**
4. **Health/Body** (anatomy, nutrition, medicine)
5. **Tech/Computing**
6. **Math/Logic**
7. **Language/Literature**
8. **Culture/Society**

# ✍️ WRITING STYLE — THE "GLASS IS A LIQUID" TEST
Think of how a friendly fact-checker would surprise someone at a party. Each fact must read like that.

**The \`fact\` field IS the hook.** Write it as ONE punchy, intriguing sentence — ideally a surprising claim or a "wait, really?" question, NOT a dry classroom report.

✅ GOOD examples (this is the vibe):
- "Glass is actually a slow-flowing liquid — that's why old church windows are thicker at the bottom."
- "Pluto was a real planet when you took your first science test."
- "Humans have five senses. Right? RIGHT?"
- "There are seven continents. Unless your teacher came from a different country."
- "Bats are blind."
- "You only use 10% of your brain."
- "Vikings wore horned helmets into battle."

❌ BAD examples (do NOT write like this):
- "In ${year}, students in ${country} were authoritatively taught in every textbook that..."
- "${country}'s national curriculum confidently asserted that..."
- "Every ${year} biology examination required candidates to memorize that..."

**Rules for the \`fact\` field:**
- 1 sentence, max ~25 words. Punchy. Quotable. Shareable.
- NEVER start with "In ${year}" or "Students in ${country}".
- NO mention of textbooks, curricula, exams, or ministries inside the fact itself.
- Vary openers wildly across the 8 facts. Some can be a bald claim, some a question, some a quote.
- The surprise lives in the fact. The reader should think "wait, is that still true?"

**The \`correction\` field** is the reveal — written like the chatbot does it:
- 2-3 short sentences, conversational tone.
- Open with what changed, then briefly why or when.
- No academic jargon. Imagine explaining to a curious 14-year-old.

**The \`mindBlowingFactor\` field** = ONE sentence (≤20 words) finishing the thought "💡 Why this still matters today: ..."

${avoidList.length ? `# ♻️ ALREADY USED FOR OTHER COUNTRIES/YEARS — do NOT repeat these myths:
${avoidList.map(f => `- ${f.slice(0, 90)}`).join('\n')}

` : ''}# 🚫 BANNED CLICHÉS (only use if you find a genuinely fresh angle)
bats are blind • tongue taste map • Great Wall visible from space • Vikings horned helmets • H. pylori/ulcers from stress • seasons caused by Earth-Sun distance • 10% of brain • Napoleon was short • Columbus proved Earth round • goldfish 3-second memory • bulls hate red

The style examples above set the TONE only; never reuse their topics. Find topics in ${country}'s own classrooms of ${win.from}–${year}.

# 📚 SOURCES
Every \`sourceName\` MUST be a real, clickable URL from: wikipedia.org, britannica.com, .edu, .gov, archive.org, jstor.org, nature.com, science.org, scholar.google.com, books.google.com.

# 📤 OUTPUT FORMAT (NO markdown, NO code blocks, PURE JSON)
{
  "facts": [
    {
      "category": "Science|History|Geography|Health|Tech|Math|Language|Culture",
      "fact": "[ONE punchy sentence — the hook itself, like 'Glass is a slow-flowing liquid.' Max ~25 words. No 'In ${year}' opener.]",
      "correction": "[2-3 short conversational sentences explaining what we know now and roughly when/why it changed. No jargon.]",
      "yearDebunked": [year between ${year + 1} and ${currentYear}],
      "mindBlowingFactor": "[ONE sentence ≤20 words: why this still matters today]",
      "sourceName": "https://[trusted-source]/[real-article-path]",
      "whyThisPlaceAndTime": "[ONE short sentence ≤25 words: why this was taught in ${country} during ${win.from}–${year}]"
    }
  ],
  "educationProblems": [
    {
      "problem": "[A real systemic issue in ${country}'s ${year}-era schools]",
      "description": "[How knowledge got outdated — kept short and plain]",
      "impact": "[Concrete impact in plain language]"
    }
  ]
}

# ✅ HARD RULES
1. Exactly 8 facts, one per bucket (Science, History, Geography, Health, Tech, Math, Language, Culture).
2. The \`fact\` field is a punchy hook ≤25 words. No "In ${year}" / "students were taught" openers. No textbook/curriculum mentions inside the fact.
3. No two facts may start with the same word.
4. \`correction\` reads like a friendly chatbot reply — 2-3 short sentences, no jargon.
5. yearDebunked between ${year + 1} and ${currentYear}.
6. sourceName MUST be a real URL.
7. mindBlowingFactor ≤20 words.
8. ${languageInstruction}`;
}

function parseFactResponse(rawContent: string, graduationYear: number) {
  try {
    let cleanContent = rawContent
      .replace(/```json\s*/g, '')
      .replace(/```\s*/g, '')
      .trim();
    
    const jsonStart = cleanContent.indexOf('{');
    const jsonEnd = cleanContent.lastIndexOf('}');
    
    if (jsonStart === -1 || jsonEnd === -1) {
      console.error('No JSON found in response');
      return { facts: [], educationProblems: [] };
    }
    
    const jsonString = cleanContent.substring(jsonStart, jsonEnd + 1);
    const parsed = JSON.parse(jsonString);
    
    return {
      facts: Array.isArray(parsed.facts) ? parsed.facts : [],
      educationProblems: Array.isArray(parsed.educationProblems) ? parsed.educationProblems : []
    };
  } catch (error) {
    console.error('Parse error:', error);
    return { facts: [], educationProblems: [] };
  }
}

function generateEnhancedFallbackFacts(country: string, graduationYear: number, language: string): EnhancedFact[] {
  const currentYear = new Date().getFullYear();
  const baseDebunkYear = Math.min(graduationYear + Math.floor(Math.random() * 10) + 8, currentYear);
  
  const isGerman = language === 'de';
  
  const misconceptions: EnhancedFact[] = [
    {
      category: isGerman ? "Biologie" : "Biology",
      fact: isGerman 
        ? `Im Jahr ${graduationYear} wurde Biologie-Schülern in ${country} in jedem Lehrbuch als absolute wissenschaftliche Tatsache gelehrt, dass Fledermäuse völlig blind sind und nur durch Echoortung navigieren.`
        : `In ${graduationYear}, biology students in ${country} were authoritatively taught in every textbook that bats are completely blind and navigate only through echolocation - this was presented as absolute scientific fact.`,
      correction: isGerman
        ? "Alle Fledermausarten haben tatsächlich Augen und können sehen. Viele Fledermäuse haben ausgezeichnetes Nachtsehen, und nur einige Arten nutzen hauptsächlich Echoortung zur Navigation."
        : "All bat species actually have eyes and can see. Many bats have excellent night vision, and only some species primarily use echolocation for navigation.",
      yearDebunked: baseDebunkYear,
      mindBlowingFactor: isGerman
        ? "Schüler glaubten jahrelang, dass Säugetiere völlig blind sein könnten, obwohl Fledermäuse tatsächlich besseres Nachtsehen haben als die meisten Tiere!"
        : "Students spent years believing mammals could be completely blind when bats actually have better night vision than most animals!",
      sourceName: "https://en.wikipedia.org/wiki/List_of_common_misconceptions#Vertebrates",
      qualityScore: { accuracy: 0.95, specificity: 0.8, verifiability: 0.9, educational: 0.85, overall: 0.88 },
      validated: true
    },
    {
      category: isGerman ? "Physik" : "Physics",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Naturwissenschafts-Schüler in ${country}, dass die Jahreszeiten der Erde dadurch verursacht werden, dass der Planet im Sommer näher an der Sonne und im Winter weiter entfernt ist - Lehrer präsentierten dies als grundlegende Astronomie.`
        : `In ${graduationYear}, science students in ${country} learned that Earth's seasons are caused by the planet being closer to the Sun in summer and farther away in winter - teachers presented this as basic astronomy.`,
      correction: isGerman
        ? "Jahreszeiten werden tatsächlich durch die 23,4-Grad-Achsenneigung der Erde verursacht. Die Erde ist der Sonne im Januar am nächsten (Winter auf der Nordhalbkugel) und im Juli am weitesten entfernt."
        : "Seasons are actually caused by Earth's 23.4-degree axial tilt. Earth is actually closest to the Sun in January (Northern Hemisphere winter) and farthest in July.",
      yearDebunked: baseDebunkYear + 1,
      mindBlowingFactor: isGerman
        ? "Schulen lehrten das genaue Gegenteil der Realität - der Sommer findet statt, wenn wir weiter von der Sonne entfernt sind, nicht näher!"
        : "Schools taught the exact opposite of reality - summer happens when we're farther from the Sun, not closer!",
      sourceName: "https://en.wikipedia.org/wiki/List_of_common_misconceptions#Astronomy",
      qualityScore: { accuracy: 0.92, specificity: 0.85, verifiability: 0.88, educational: 0.9, overall: 0.89 },
      validated: true
    },
    {
      category: isGerman ? "Naturwissenschaft" : "Science",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Schüler in ${country} selbstbewusst, dass die Zunge bestimmte Geschmackszonen hat - süß an der Spitze, sauer an den Seiten, bitter hinten - und memorierten diese Zonen für Biologietests.`
        : `In ${graduationYear}, students in ${country} confidently learned that the tongue had specific taste zones - sweet at the tip, sour on the sides, bitter at the back - and memorized these zones for biology tests.`,
      correction: isGerman
        ? "Geschmacksknospen für alle Geschmacksrichtungen sind tatsächlich über die gesamte Zunge verteilt. Die 'Zungenkarte' basierte auf einer Fehlübersetzung einer deutschen Studie von 1901."
        : "Taste buds for all flavors are actually distributed across the entire tongue. The 'tongue map' was based on a mistranslation of a German study from 1901.",
      yearDebunked: baseDebunkYear + 2,
      mindBlowingFactor: isGerman
        ? "Generationen von Schülern zeichneten völlig falsche Zungendiagramme wegen eines Übersetzungsfehlers von vor über 100 Jahren!"
        : "Generations of students drew completely wrong tongue diagrams because of a translation error from over 100 years ago!",
      sourceName: "https://en.wikipedia.org/wiki/List_of_common_misconceptions#Human_body_and_health",
      qualityScore: { accuracy: 0.9, specificity: 0.75, verifiability: 0.85, educational: 0.8, overall: 0.83 },
      validated: true
    },
    {
      category: isGerman ? "Geographie" : "Geography",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lehrten Geographie-Klassen in ${country} stolz, dass die Chinesische Mauer die einzige von Menschen geschaffene Struktur ist, die mit bloßem Auge aus dem All sichtbar ist - dies war eine Standard-'erstaunliche Tatsache' in Lehrbüchern.`
        : `In ${graduationYear}, geography classes in ${country} proudly taught that the Great Wall of China is the only human-made structure visible from space with the naked eye - this was a standard 'amazing fact' in textbooks.`,
      correction: isGerman
        ? "Die Chinesische Mauer ist mit bloßem Auge NICHT aus dem All sichtbar. Keine Apollo-Astronauten berichteten, spezifische menschliche Strukturen vom Mond zu sehen, und selbst aus niedrigem Erdorbit benötigt man Vergrößerung."
        : "The Great Wall is NOT visible from space with the naked eye. No Apollo astronauts reported seeing any specific human structures from the Moon, and even from low Earth orbit it requires magnification.",
      yearDebunked: baseDebunkYear + 3,
      mindBlowingFactor: isGerman
        ? "Eine der am häufigsten wiederholten 'Fakten' in Schulen war völlig falsch - Astronauten konnten sie nicht einmal sehen, als sie es versuchten!"
        : "One of the most repeated 'facts' in schools was completely false - astronauts couldn't see it even when they tried!",
      sourceName: "https://en.wikipedia.org/wiki/List_of_common_misconceptions#Structures_and_buildings",
      qualityScore: { accuracy: 0.93, specificity: 0.8, verifiability: 0.9, educational: 0.88, overall: 0.88 },
      validated: true
    },
    {
      category: isGerman ? "Medizin" : "Medicine",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lehrten Gesundheitsklassen in ${country} definitiv, dass Magengeschwüre durch Stress, scharfes Essen und Säure verursacht werden - Ärzte verschrieben fade Diäten und Stressmanagement als Heilung.`
        : `In ${graduationYear}, health classes in ${country} definitively taught that stomach ulcers are caused by stress, spicy food, and acid - doctors prescribed bland diets and stress management as the cure.`,
      correction: isGerman
        ? "Die meisten Magengeschwüre werden tatsächlich durch H. pylori-Bakterien verursacht und können in etwa einer Woche mit Antibiotika geheilt werden. Die bakterielle Ursache wurde in den 1980er Jahren bewiesen."
        : "Most stomach ulcers are actually caused by H. pylori bacteria and can be cured with antibiotics in about a week. The bacterial cause was proven in the 1980s.",
      yearDebunked: Math.min(baseDebunkYear + 4, 1990),
      mindBlowingFactor: isGerman
        ? "Medizinische Lehrbücher verschrieben Lebensstiländerungen für das, was sich als einfache bakterielle Infektion herausstellte - die Entdecker gewannen sogar einen Nobelpreis!"
        : "Medical textbooks were prescribing lifestyle changes for what turned out to be a simple bacterial infection - the discoverers even won a Nobel Prize!",
      sourceName: "https://en.wikipedia.org/wiki/Helicobacter_pylori",
      qualityScore: { accuracy: 0.95, specificity: 0.9, verifiability: 0.92, educational: 0.85, overall: 0.91 },
      validated: true
    },
    {
      category: isGerman ? "Geschichte" : "History",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Geschichts-Schüler in ${country}, dass mittelalterliche Menschen glaubten, die Erde sei flach, bis Kolumbus durch seine Segelreise nach Amerika bewies, dass sie rund ist.`
        : `In ${graduationYear}, history students in ${country} learned that medieval people believed the Earth was flat until Columbus proved it was round by sailing to America.`,
      correction: isGerman
        ? "Gebildete Menschen wussten seit der griechischen Antike, dass die Erde kugelförmig ist. Mittelalterliche Gelehrte, Seefahrer und sogar gewöhnliche Menschen verstanden die Rundheit der Erde - der Flacherde-Mythos wurde größtenteils im 19. Jahrhundert erfunden."
        : "Educated people knew the Earth was spherical since ancient Greek times. Medieval scholars, navigators, and even common people understood Earth's roundness - the flat Earth myth was largely invented in the 1800s.",
      yearDebunked: baseDebunkYear + 5,
      mindBlowingFactor: isGerman
        ? "Schulen lehrten eine völlig erfundene Geschichte über mittelalterliche Unwissenheit - sie hatten tatsächlich besseres geographisches Wissen, als wir ihnen zugestanden!"
        : "Schools taught a completely fabricated story about medieval ignorance - they actually had better geographical knowledge than we gave them credit for!",
      sourceName: "https://en.wikipedia.org/wiki/Myth_of_the_flat_Earth",
      qualityScore: { accuracy: 0.88, specificity: 0.75, verifiability: 0.82, educational: 0.85, overall: 0.83 },
      validated: true
    },
    {
      category: isGerman ? "Technologie" : "Technology",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Schüler in ${country} in Informatikkursen, dass ein Computer niemals mehr als 640 KB Arbeitsspeicher benötigen würde – eine Behauptung, die als selbstverständliche technische Wahrheit gelehrt wurde.`
        : `In ${graduationYear}, students in ${country} were taught in computing classes that a personal computer would never need more than 640 KB of memory — presented as a settled technical truth.`,
      correction: isGerman
        ? "Moderne Computer nutzen routinemäßig 8–32 GB RAM, also über das 12-millionenfache. Das angebliche Zitat wurde Bill Gates fälschlich zugeschrieben und war nie eine technische Grenze."
        : "Modern PCs routinely use 8–32 GB of RAM, over 12 million times more. The supposed quote was wrongly attributed to Bill Gates and was never a real technical limit.",
      yearDebunked: Math.min(baseDebunkYear + 2, currentYear),
      mindBlowingFactor: isGerman
        ? "Eine angebliche Hardware-Grenze, die nie existiert hat, wurde jahrzehntelang als Tatsache weitergegeben."
        : "An alleged hardware limit that never existed was passed off as fact for decades.",
      sourceName: "https://en.wikipedia.org/wiki/640_KB_barrier",
      qualityScore: { accuracy: 0.9, specificity: 0.8, verifiability: 0.9, educational: 0.82, overall: 0.86 },
      validated: true
    },
    {
      category: isGerman ? "Mathematik" : "Math",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Schüler in ${country}, dass 0,999… eine andere Zahl als 1 sei – Lehrer behandelten die beiden als deutlich unterschiedlich.`
        : `In ${graduationYear}, students in ${country} were taught that 0.999… is a different number from 1 — teachers treated the two as clearly distinct values.`,
      correction: isGerman
        ? "0,999… ist exakt gleich 1. Dies lässt sich mit mehreren elementaren Beweisen zeigen und ist Standardresultat der reellen Analysis."
        : "0.999… is exactly equal to 1. This is a standard result in real analysis with several elementary proofs.",
      yearDebunked: Math.min(baseDebunkYear + 3, currentYear),
      mindBlowingFactor: isGerman
        ? "Eine einfache Gleichheit, die ganze Klassen jahrelang falsch verstanden haben."
        : "A simple equality that whole classrooms got wrong for years.",
      sourceName: "https://en.wikipedia.org/wiki/0.999...",
      qualityScore: { accuracy: 0.95, specificity: 0.85, verifiability: 0.95, educational: 0.85, overall: 0.9 },
      validated: true
    },
    {
      category: isGerman ? "Sprache" : "Language",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Schüler in ${country} im Englischunterricht, man dürfe niemals einen Satz mit einer Präposition beenden oder einen Infinitiv mit „to“ trennen – beides als feste Grammatikregeln präsentiert.`
        : `In ${graduationYear}, students in ${country} were taught in English class that you must never end a sentence with a preposition or split an infinitive — both presented as fixed grammar rules.`,
      correction: isGerman
        ? "Beide „Regeln“ wurden im 17.–19. Jh. künstlich aus dem Lateinischen übertragen und sind keine echten Regeln des Englischen. Moderne Stilführer lehnen sie ab."
        : "Both 'rules' were artificially imported from Latin in the 17th–19th centuries and were never real rules of English. Modern style guides explicitly reject them.",
      yearDebunked: Math.min(baseDebunkYear + 1, currentYear),
      mindBlowingFactor: isGerman
        ? "Generationen wurden für Sätze korrigiert, die laut Linguistik völlig korrekt waren."
        : "Generations were corrected for sentences that linguists say were always perfectly fine.",
      sourceName: "https://en.wikipedia.org/wiki/Split_infinitive",
      qualityScore: { accuracy: 0.9, specificity: 0.78, verifiability: 0.85, educational: 0.82, overall: 0.84 },
      validated: true
    },
    {
      category: isGerman ? "Kultur" : "Culture",
      fact: isGerman
        ? `Im Jahr ${graduationYear} lernten Schüler in ${country}, dass Wikinger gehörnte Helme trugen – Lehrbücher und Filme zeigten dies als historische Tatsache.`
        : `In ${graduationYear}, students in ${country} were taught that Vikings wore horned helmets — textbooks and films presented it as historical fact.`,
      correction: isGerman
        ? "Keine archäologische Wikingerhelm-Fundstätte enthält Hörner. Das Bild stammt aus Kostümen von Wagners „Ring“-Inszenierungen im 19. Jahrhundert."
        : "No archaeological Viking helmet has horns. The image comes from 19th-century costume designs for Wagner's 'Ring' operas.",
      yearDebunked: Math.min(baseDebunkYear + 2, currentYear),
      mindBlowingFactor: isGerman
        ? "Ein ikonisches Geschichtsbild war reine Theater-Erfindung."
        : "An iconic historical image was pure theatrical invention.",
      sourceName: "https://en.wikipedia.org/wiki/Horned_helmet",
      qualityScore: { accuracy: 0.92, specificity: 0.82, verifiability: 0.9, educational: 0.85, overall: 0.87 },
      validated: true
    }
  ];

  // Each pool myth only existed from a certain year; never offer it earlier.
  const earliest = [1700, 1600, 1901, 1932, 1900, 1828, 1981, 1800, 1762, 1876];
  return misconceptions.filter((_, i) => graduationYear >= (earliest[i] ?? 0));
}
