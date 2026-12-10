export interface KnowledgeInput {
  title: string;
  content: string;
  category: string;
}

export interface KnowledgePayload {
  documentId: string;
  title: string;
  content: string;
  category: string;
  chunkIndex: number;
  totalChunks: number;
  createdAt: string;
}

export interface KnowledgePoint {
  id: string | number;
  payload: KnowledgePayload;
}

export interface KnowledgeResponse {
  success: boolean;
  data: {
    points: KnowledgePoint[];
    next_page_offset?: string | number | null;
  };
}

export interface SearchInput {
  question: string;
  limit: number;
  category?: string;
  scoreThreshold?: number;
}

export interface SearchResult {
  rank?: number;
  sourceId?: number;
  pointId: string | number;
  documentId: string;
  title: string;
  content: string;
  category: string;
  score: number;
  chunkIndex?: number;
}

export interface SearchResponse {
  success: boolean;
  question: string;
  totalResults: number;
  executionTimeMs: number;
  data: SearchResult[];
}

export interface RagResponse {
  success: boolean;
  question: string;
  answer: string;
  model: string | null;

  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };

  sources: SearchResult[];
  executionTimeMs: number;
}

