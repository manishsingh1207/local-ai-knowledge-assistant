import {
    qdrant,
    COLLECTION_NAME
} from "../config/qdrant.js";

import {
    generateEmbedding
} from "./embedding.service.js";

interface SearchOptions {
    limit?: number;
    category?: string;
    scoreThreshold?: number;
}

export async function semanticSearch(
    question: string,
    options: SearchOptions = {}
) {

    const {
        limit = 3,
        category,
        scoreThreshold
    } = options;

    // Step 1: Generate query embedding
    const queryVector = await generateEmbedding(
        question,
        "query"
    );

    // Step 2: Search similar vectors in Qdrant
    const result = await qdrant.query(COLLECTION_NAME, {
        query: queryVector,

        limit: limit,

        score_threshold: scoreThreshold,

        with_payload: true,

        with_vector: false,

        filter: category
            ? {
                must: [
                    {
                        key: "category",
                        match: {
                            value: category
                        }
                    }
                ]
            }
            : undefined
    });

    // Step 3: Format search results
    return result.points.map((point, index) => ({
        rank: index + 1,
        pointId: point.id,
        score: point.score,
        documentId: point.payload?.documentId,
        title: point.payload?.title,
        content: point.payload?.content,
        category: point.payload?.category,
        chunkIndex: point.payload?.chunkIndex
    }));
}