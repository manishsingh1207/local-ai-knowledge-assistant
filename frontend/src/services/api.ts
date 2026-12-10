import type {
  KnowledgeInput,
  KnowledgeResponse,
  SearchInput,
  SearchResponse,
  RagResponse,
} from "../types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(error?.message || `Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

// Backend health check
export function checkHealth() {
  return request<{ status: string }>("/health");
}

// Add knowledge
export function addKnowledge(data: KnowledgeInput) {
  return request("/knowledge", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// List knowledge
export function getKnowledge() {
  return request<KnowledgeResponse>("/knowledge");
}

// Delete document
export function deleteKnowledge(documentId: string) {
  return request(`/knowledge/${documentId}`, {
    method: "DELETE",
  });
}

// Semantic search
export function searchKnowledge(data: SearchInput) {
  return request<SearchResponse>("/search", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// RAG-based answer generation
export function askQuestion(data: SearchInput) {
  return request<RagResponse>("/ask", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
