import {
    ollama,
    EMBEDDING_MODEL
} from "../config/ollama.js";

import { VECTOR_SIZE } from "../config/qdrant.js";

type EmbeddingType = "document" | "query";

function prepareText(
    text: string,
    type: EmbeddingType
): string {
    return type === "query"
        ? `search_query: ${text}`
        : `search_document: ${text}`;
}

// Generate a single embedding
export async function generateEmbedding(
    text: string,
    type: EmbeddingType = "document"
): Promise<number[]> {

    const response = await ollama.embed({
        model: EMBEDDING_MODEL,
        input: prepareText(text, type)
    });

    const vector = response.embeddings[0];

    if (!vector || vector.length !== VECTOR_SIZE) {
        throw new Error("Invalid embedding dimensions");
    }

    return vector;
}

// Generate multiple embeddings
export async function generateBatchEmbeddings(
    texts: string[],
    type: EmbeddingType = "document"
): Promise<number[][]> {

    const response = await ollama.embed({
        model: EMBEDDING_MODEL,
        input: texts.map(text => prepareText(text, type))
    });

    if (
        response.embeddings.length !== texts.length ||
        response.embeddings.some(
            vector => vector.length !== VECTOR_SIZE
        )
    ) {
        throw new Error("Invalid batch embeddings");
    }

    return response.embeddings;
}