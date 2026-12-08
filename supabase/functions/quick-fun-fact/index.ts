import { generateFactText, factGatewayFailure, FACT_OUTPUT_BUDGETS, CLAUDE_FAST_MODEL } from "../_shared/fact-ai.ts";

import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

// Wikipedia snippet fetch for quick validation
async function getQuickWikipediaSnippet(topic: string): Promise<string> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(topic)}&format=json&origin=*&srlimit=1`;
    const searchRes = await fetch(searchUrl, { signal: AbortSignal.timeout(3000) });
    const searchData = await searchRes.json();
    
    if (searchData.query?.search?.[0]) {
      return searchData.query.search[0].snippet.replace(/<[^>]*>/g, '').substring(0, 200);
    }
  } catch (err) {
    console.log('Wikipedia snippet fetch failed:', err);
  }
  return '';
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { country, graduationYear, language = 'en' } = await req.json();
    
    if (!country || !graduationYear) {
      return new Response(
        JSON.stringify({ error: 'Country and graduation year are required' }), 
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }


    // Quick Wikipedia context
    const wikiSnippet = await getQuickWikipediaSnippet(`${country} education ${graduationYear}`);
    
    const factType = getFactGenerationType(graduationYear);
    const languageInstruction = language === 'de' ? 'Respond in German.' : 'Respond in English.';
    
    let prompt = '';
    if (factType === 'modern') {
      prompt = `${languageInstruction}

Wikipedia context: ${wikiSnippet}

Generate ONE quick, verifiable fact about education in ${country} around ${graduationYear}. Use documented information only.

Format: "In ${graduationYear}, ${country} students were taught that [specific educational fact based on real curriculum]."

Keep it 1-2 sentences, specific, and verifiable. Focus on real educational practices.`;
    } else if (factType === 'historical') {
      prompt = `${languageInstruction}

Wikipedia context: ${wikiSnippet}

Generate ONE quick, verifiable historical fact about education in ${country} around ${graduationYear}.

Format: "In ${graduationYear}, educated people in ${country} learned that [specific historical belief]."

Keep it 1-2 sentences and based on documented history.`;
    } else {
      prompt = `${languageInstruction}

Generate ONE quick historical fact about knowledge in ${country} around ${graduationYear}.

Format: "In ${graduationYear}, people in ${country} believed that [documented historical worldview]."

Keep it 1-2 sentences and historically accurate.`;
    }

    console.log(`Generating RAG-based quick fact for ${country} ${graduationYear}`);

    const quickFunFact = await generateFactText({
      messages: [
        { role: 'system', content: 'You are an educational historian. Generate only verifiable, documented facts. Keep responses concise.' },
        { role: 'user', content: prompt }
      ],
      temperature: 0.2,
      max_tokens: FACT_OUTPUT_BUDGETS.quick,
      model: CLAUDE_FAST_MODEL,
      reasoning: { effort: 'none' },
    });

    console.log('Generated RAG-based fact:', quickFunFact.substring(0, 100) + '...');

    return new Response(JSON.stringify({
      quickFunFact: quickFunFact.trim()
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    const failure = factGatewayFailure(error);
    if (failure) return new Response(JSON.stringify({ error: failure.error }), {
      status: failure.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    console.error('Error in quick-fun-fact function:', error);
    return new Response(JSON.stringify({ 
      error: error.message || 'Internal server error' 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

function getFactGenerationType(year: number): 'modern' | 'historical' | 'ancient' {
  if (year >= 1900) return 'modern';
  if (year >= 1800) return 'historical';
  return 'ancient';
}
