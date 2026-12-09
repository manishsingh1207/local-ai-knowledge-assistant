import { Router } from "express";
import { z } from "zod";

import {
    generateEmbedding,
    generateBatchEmbeddings
} from "../services/embedding.service.js";

import {
    cosineSimilarity
} from "../utils/similarity.js";

import {
    EMBEDDING_MODEL
} from "../config/ollama.js";

const router = Router();

// Generate a single embedding
router.post("/generate", async (req, res) => {

    const { text } = z.object({
        text: z.string().trim().min(1).max(10000)
    }).parse(req.body);

    const vector = await generateEmbedding(text);

    res.json({
        success: true,
        model: EMBEDDING_MODEL,
        text,
        dimensions: vector.length,
        embedding: vector
    });
});

// Generate multiple embeddings
router.post("/batch", async (req, res) => {

    const { texts } = z.object({
        texts: z.array(
            z.string().trim().min(1).max(10000)
        ).min(1).max(20)
    }).parse(req.body);

    const embeddings =
        await generateBatchEmbeddings(texts);

    res.json({
        success: true,
        count: embeddings.length,
        data: texts.map((text, index) => ({
            text,
            dimensions: embeddings[index].length,
            embedding: embeddings[index]
        }))
    });
});

// Compare two sentences
router.post("/compare", async (req, res) => {

    const { text1, text2 } = z.object({
        text1: z.string().trim().min(1).max(10000),
        text2: z.string().trim().min(1).max(10000)
    }).parse(req.body);

    const [vectorA, vectorB] =
        await generateBatchEmbeddings([text1, text2]);

    const similarity =
        cosineSimilarity(vectorA, vectorB);

    res.json({
        success: true,
        text1,
        text2,
        similarity: Number(similarity.toFixed(4))
    });
});

export default router;