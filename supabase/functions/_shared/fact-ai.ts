import type {} from "./ai-gateway/models.d.ts";
import { GatewayError, streamChatCompletion, type GeminiChatFields, type ChatEventByModel } from "npm:@lovable.dev/ai-gateway@0.1.22";

export const FACT_OUTPUT_BUDGETS = { enhanced: 4000, legacy: 3000, quick: 150 } as const;

export async function collectFactText(events: AsyncIterable<ChatEventByModel["google/gemini-3.8-flash"]>): Promise<string> {
  let text = "";
  let completed = false;
  for await (const event of events) {
    if ("error" in event) throw new Error("AI generation failed before completion.");
    for (const choice of event.choices) {
      if (choice.delta.refusal) throw new Error("The AI declined this request.");
      if (choice.finish_reason === "length") throw new Error("AI output reached its limit before completion.");
      if (choice.finish_reason === "stop") completed = true;
      text += choice.delta.content ?? "";
    }
  }
  if (!completed) throw new Error("AI stream ended before completion.");
  if (!text.trim()) throw new Error("No content generated from AI");
  return text;
}

export async function generateFactText(fields: GeminiChatFields): Promise<string> {
  try {
    const stream = await streamChatCompletion({ ...fields, model: "google/gemini-3.8-flash" });
    return await collectFactText(stream);
  } catch (error) {
    if (error instanceof GatewayError) {
      console.error("Fact AI Gateway failure", {
        code: error.code, httpStatus: error.httpStatus, outcome: error.outcome,
        recovery: error.recovery, remote: error.remote, ids: error.ids,
      });
    }
    throw error;
  }
}

export function factGatewayFailure(error: unknown): { error: string; status: number } | null {
  if (!(error instanceof GatewayError)) return null;
  if (error.httpStatus === 402) return { error: "AI credits exhausted. Please add credits to continue.", status: 402 };
  if (error.httpStatus === 429) return { error: "Too many requests. Please wait before trying again.", status: 429 };
  if (error.httpStatus === 403) return { error: "AI access is restricted. The workspace owner must restore access.", status: 403 };
  return { error: "AI generation could not be completed. No automatic repeat was made.", status: 503 };
}