import "dotenv/config";
import { Ollama } from "ollama";

export const ollama = new Ollama({
    host: process.env.OLLAMA_URL || "http://localhost:11434"
});

export const EMBEDDING_MODEL =
    process.env.EMBEDDING_MODEL || "nomic-embed-text";

export const LLM_MODEL =
    process.env.LLM_MODEL || "qwen2.5:0.5b";