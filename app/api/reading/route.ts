import {
  buildFallbackInterpretation,
  buildReadingPrompt,
  parseModelInterpretation
} from "@/lib/ai/prompts";
import { getSafetyDecision } from "@/lib/ai/safety";
import { generateReadingWithCustomModel } from "@/lib/ai/custom-model";
import { createReadingRecord } from "@/lib/db/readings";
import { ensureBusinessUser } from "@/lib/db/users";
import { hasSupabaseEnv } from "@/lib/env";
import { consumeDailyQuota, getQuotaIdentity } from "@/lib/quota";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { drawCards } from "@/lib/tarot/draw";
import { getSpreadDefinition } from "@/lib/tarot/spreads";
import type { ReadingRequest, UserTier } from "@/types";

function encodeSse(event: string, data: unknown) {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

function chunkText(text: string, chunkSize = 24): string[] {
  const chunks: string[] = [];

  for (let index = 0; index < text.length; index += chunkSize) {
    chunks.push(text.slice(index, index + chunkSize));
  }

  return chunks;
}

function sseErrorResponse(message: string, status = 400) {
  return new Response(encodeSse("error", { message }), {
    status,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}

export async function POST(request: Request) {
  const body = (await request.json()) as ReadingRequest;

  if (!body?.spreadType || !body?.direction) {
    return sseErrorResponse("缺少必要字段：spreadType 或 direction。", 400);
  }

  const safety = getSafetyDecision(body.question ?? "");

  if (!safety.allowed) {
    return sseErrorResponse(safety.reason ?? "当前问题暂不支持处理。", 400);
  }

  let userId: string | null = null;
  let userTier: UserTier = "free";

  if (hasSupabaseEnv()) {
    try {
      const supabase = await createSupabaseServerClient();
      const {
        data: { user }
      } = await supabase.auth.getUser();

      userId = user?.id ?? null;
      if (user) {
        const businessUser = await ensureBusinessUser(user);
        userTier = businessUser?.tier ?? "free";
      }
    } catch (error) {
      console.error("Failed to load session before quota", error);
    }
  }

  const quota = await consumeDailyQuota(
    getQuotaIdentity({
      request,
      userId
    }),
    userTier
  );

  if (!quota.allowed) {
    return sseErrorResponse("今日免费次数已用完。", 429);
  }

  const cards = drawCards({
    spreadType: body.spreadType
  });

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();

      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(encodeSse(event, data)));
      };

      try {
        send("meta", {
          spreadType: body.spreadType,
          direction: body.direction,
          cards,
          quota
        });

        const prompt = buildReadingPrompt({
          direction: body.direction,
          question: safety.sanitizedQuestion,
          spread: getSpreadDefinition(body.spreadType),
          cards
        });

        let interpretation = buildFallbackInterpretation(cards, safety.sanitizedQuestion);

        try {
          const modelOutput = await generateReadingWithCustomModel(prompt);

          if (modelOutput) {
            interpretation = parseModelInterpretation(modelOutput);
          }
        } catch (error) {
          console.error("Custom model failed, using fallback interpretation", error);
        }

        const resultFull = userTier === "free" ? null : interpretation.resultFull;

        for (const chunk of chunkText(interpretation.resultFree)) {
          send("text-delta", { delta: chunk });
        }

        let persistedReading = null;

        if (hasSupabaseEnv()) {
          try {
            persistedReading = await createReadingRecord({
              userId,
              question: safety.sanitizedQuestion || null,
              direction: body.direction,
              spreadType: body.spreadType,
              cards,
              resultFree: interpretation.resultFree,
              resultFull,
              keyQuote: interpretation.keyQuote
            });
          } catch (error) {
            console.error("Failed to persist reading", error);
          }
        }

        send("done", {
          id: persistedReading?.id ?? null,
          persisted: Boolean(persistedReading),
          keyQuote: interpretation.keyQuote,
          resultFree: interpretation.resultFree,
          resultFull
        });
      } catch (error) {
        send("error", {
          message: error instanceof Error ? error.message : "占卜请求失败。"
        });
      } finally {
        controller.close();
      }
    }
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive"
    }
  });
}
