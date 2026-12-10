import { Router } from "express";
import { z } from "zod";

import { askQuestion } from "../services/rag.service.js";

const router = Router();

const askSchema = z.object({
  question: z.string().trim().min(1).max(2000),

  limit: z.number().int().min(1).max(5).default(3),

  category: z.string().trim().min(1).optional(),

  scoreThreshold: z.number().min(-1).max(1).default(0.5),
});

router.post("/", async (req, res) => {
  const { question, limit, category, scoreThreshold } = askSchema.parse(
    req.body,
  );

  const result = await askQuestion(question, {
    limit,
    category,
    scoreThreshold,
  });

  res.json({
    success: true,
    ...result,
  });
});

export default router;
