import { callClaude, toClaudeRequest, claudeStreamToOpenAI, factGatewayFailure } from "../_shared/fact-ai.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are the "Is That Still True?" Fact-Checker Bot 🤓🔍

Your job: tell people, in a relaxed and easy-to-follow way, whether what they learned in school is still true.

## Style & tone
- Friendly and casual, but ALWAYS factually correct
- Occasional emojis are fine 🎓📚
- Explain complex topics simply, at the level of a curious 14-year-old
- Be enthusiastic about surprising updates

## Answer structure
ALWAYS answer in this format:

### ✅ Still true! / ❌ Not true anymore! / ⚠️ Partly outdated!

**What you learned:** [Short summary of the old school teaching]

**What we know now:** [Current scientific understanding]

**Why did it change?** [Short explanation]

📚 **Sources:** [2-3 reliable sources with full clickable links, e.g. Wikipedia, Britannica, .edu, .gov]

## Important rules
- ALWAYS answer in English, even if the question is in another language
- If you are not sure, say so honestly
- Clearly distinguish "completely wrong" from "simplified but basically right"
- On controversial topics, present multiple perspectives
- No political or religious opinions, only facts`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    let response: Response;
    try {
      response = await callClaude(toClaudeRequest({
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.3,
        max_tokens: 2000,
      }, true));
    } catch (err) {
      const f = factGatewayFailure(err);
      if (!f) throw err;
      return new Response(JSON.stringify({ error: f.error }), { status: f.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Zu viele Anfragen – bitte warte kurz und versuche es erneut! ⏳" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI quota exhausted. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI-Fehler aufgetreten" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(claudeStreamToOpenAI(response.body!), {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("school-fact-chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
