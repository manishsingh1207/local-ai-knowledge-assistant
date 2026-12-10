import { ollama, LLM_MODEL } from "../config/ollama.js";

export async function generateAnswer(systemPrompt: string, userPrompt: string) {
  const response = await ollama.chat({
    model: LLM_MODEL,

    messages: [
      {
        role: "system",
        content: systemPrompt,
      },
      {
        role: "user",
        content: userPrompt,
      },
    ],

    stream: false,

    options: {
      temperature: 0.1,
      num_predict: 256,
      num_ctx: 4096,
    },
  });

  return {
    answer: response.message.content.trim(),

    model: LLM_MODEL,

    usage: {
      inputTokens: response.prompt_eval_count,
      outputTokens: response.eval_count,
    },
  };
}
