import { Router } from "express";
import { z } from "zod";

import {
    semanticSearch
} from "../services/search.service.js";

const router = Router();

const searchSchema = z.object({
    question: z.string().trim().min(1).max(2000),

    limit: z.number()
        .int()
        .min(1)
        .max(20)
        .default(3),

    category: z.string()
        .trim()
        .min(1)
        .optional(),

    scoreThreshold: z.number()
        .min(-1)
        .max(1)
        .optional()
});

router.post("/", async (req, res) => {

    const {
        question,
        limit,
        category,
        scoreThreshold
    } = searchSchema.parse(req.body);

    const startTime = performance.now();

    const results = await semanticSearch(question, {
        limit,
        category,
        scoreThreshold
    });

    const executionTime =
        performance.now() - startTime;

    res.json({
        success: true,

        question,

        totalResults: results.length,

        executionTimeMs: Math.round(executionTime),

        data: results
    });
});

export default router;