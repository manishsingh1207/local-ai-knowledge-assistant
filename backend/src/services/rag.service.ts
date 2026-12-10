import { semanticSearch } from "./search.service.js";

import { generateAnswer } from "./llm.service.js";

import { SYSTEM_PROMPT, buildPrompt } from "../utils/prompt.js";

interface RagOptions {
  limit?: number;
  category?: string;
  scoreThreshold?: number;
}

const FALLBACK_ANSWER =
  "I do not have enough information in the knowledge base.";

export async function askQuestion(question: string, options: RagOptions = {}) {
  const startTime = performance.now();

  const { limit = 3, category, scoreThreshold = 0.5 } = options;

  // ====================================
  // R: RETRIEVAL
  // ====================================

  const results = await semanticSearch(question, {
    limit,
    category,
    scoreThreshold,
  });

  // Filter invalid or empty content
  const validResults = results.filter(
    (result) =>
      typeof result.content === "string" && result.content.trim().length > 0,
  );

  // Stop if no relevant information exists
  if (validResults.length === 0) {
    return {
      question,
      answer: FALLBACK_ANSWER,
      sources: [],
      model: null,
      executionTimeMs: Math.round(performance.now() - startTime),
    };
  }

  // Format retrieved sources
  const sources = validResults.map((result, index) => ({
    sourceId: index + 1,
    documentId: result.documentId,
    pointId: result.pointId,
    title: String(result.title ?? "Untitled"),
    content: String(result.content),
    category: result.category,
    score: result.score,
  }));

  // ====================================
  // A: AUGMENTATION
  // ====================================

  const prompt = buildPrompt(question, sources);

  // ====================================
  // G: GENERATION
  // ====================================

  const generation = await generateAnswer(SYSTEM_PROMPT, prompt);

  // ====================================
  // FINAL RESPONSE
  // ====================================

  return {
    question,

    answer: generation.answer || FALLBACK_ANSWER,

    model: generation.model,

    usage: generation.usage,

    sources,

    executionTimeMs: Math.round(performance.now() - startTime),
  };
}
