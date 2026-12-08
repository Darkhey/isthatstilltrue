import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "npm:zod@3.23.8";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const inquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(255),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(200).optional().default(""),
});

const jsonResponse = (body: Record<string, unknown>, status = 200) => new Response(
  JSON.stringify(body),
  { status, headers: { ...corsHeaders, "Content-Type": "application/json" } },
);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > 20_000) {
    return jsonResponse({ error: "Request too large" }, 413);
  }

  try {
    const parsed = inquirySchema.safeParse(await req.json());
    if (!parsed.success) {
      return jsonResponse({ error: "Please check your name, email, and message." }, 400);
    }

    // Honeypot submissions receive a neutral response without creating a record.
    if (parsed.data.website) {
      return jsonResponse({ ok: true });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !serviceRoleKey) {
      console.error("Domain inquiry backend is not configured");
      return jsonResponse({ error: "Inquiry service unavailable" }, 503);
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const { error } = await supabase.from("domain_inquiries").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      domain: "isthatstilltrue.com",
    });

    if (error) {
      console.error("Domain inquiry insert failed:", error.message);
      return jsonResponse({ error: "Could not save inquiry" }, 500);
    }

    return jsonResponse({ ok: true });
  } catch {
    return jsonResponse({ error: "Invalid request" }, 400);
  }
});
