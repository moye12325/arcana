import { getCustomModelEnv, hasCustomModelEnv } from "@/lib/env";

type ResponsesApiResult = {
  output_text?: string;
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
};

function extractOutputText(payload: ResponsesApiResult): string {
  if (typeof payload.output_text === "string" && payload.output_text.trim()) {
    return payload.output_text.trim();
  }

  const chunks =
    payload.output
      ?.flatMap((item) => item.content ?? [])
      .map((item) => item.text ?? "")
      .filter(Boolean) ?? [];

  return chunks.join("\n").trim();
}

export async function generateReadingWithCustomModel(prompt: string): Promise<string | null> {
  if (!hasCustomModelEnv()) {
    return null;
  }

  const customEnv = getCustomModelEnv();
  const response = await fetch(`${customEnv.customModelBaseUrl}/responses`, {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${customEnv.openAiApiKey}`
    },
    body: JSON.stringify({
      model: customEnv.customModelName,
      store: false,
      instructions:
        "你是 ARCANA 的塔罗心理探索解读助手。必须严格遵守请求中的输出格式，不要偏离任务。",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: prompt
            }
          ]
        }
      ],
      reasoning: {
        effort: customEnv.customModelReasoningEffort
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Custom model request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as ResponsesApiResult;
  const outputText = extractOutputText(payload);

  if (!outputText) {
    throw new Error("Custom model returned empty output.");
  }

  return outputText;
}
