import { randomUUID } from "node:crypto";

import {
    qdrant,
    COLLECTION_NAME
} from "../config/qdrant.js";

import {
    EMBEDDING_MODEL
} from "../config/ollama.js";

import {
    generateBatchEmbeddings
} from "./embedding.service.js";

import {
    chunkText
} from "../utils/chunking.js";

export async function addKnowledge(
    title: string,
    content: string,
    category: string
) {

    const documentId = randomUUID();

    // Step 1: Split document into chunks
    const chunks = chunkText(content);

    // Step 2: Generate embeddings
    const embeddings =
        await generateBatchEmbeddings(
            chunks.map(chunk => `${title}\n${chunk}`)
        );

    // Step 3: Prepare Qdrant points
    const points = chunks.map((chunk, index) => ({
        id: randomUUID(),

        vector: embeddings[index],

        payload: {
            documentId,
            title,
            content: chunk,
            category,
            chunkIndex: index,
            totalChunks: chunks.length,
            embeddingModel: EMBEDDING_MODEL,
            createdAt: new Date().toISOString()
        }
    }));

    // Step 4: Store vectors in Qdrant
    await qdrant.upsert(COLLECTION_NAME, {
        wait: true,
        points
    });

    return {
        documentId,
        title,
        category,
        totalChunks: chunks.length,
        dimensions: embeddings[0].length
    };
}

// Retrieve knowledge chunks
export async function getKnowledge() {

    return await qdrant.scroll(COLLECTION_NAME, {
        limit: 100,
        with_payload: true,
        with_vector: false
    });
}

// Delete all chunks belonging to a document
export async function deleteKnowledge(
    documentId: string
) {

    return await qdrant.delete(COLLECTION_NAME, {
        wait: true,

        filter: {
            must: [
                {
                    key: "documentId",
                    match: {
                        value: documentId
                    }
                }
            ]
        }
    });
}