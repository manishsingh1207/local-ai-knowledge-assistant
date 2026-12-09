import { Router } from "express";
import { z } from "zod";

import {
    addKnowledge,
    getKnowledge,
    deleteKnowledge
} from "../services/knowledge.service.js";

const router = Router();

const knowledgeSchema = z.object({
    title: z.string().trim().min(1).max(200),
    content: z.string().trim().min(1).max(10000),
    category: z.string().trim().min(1).max(100)
});

// Add a document
router.post("/", async (req, res) => {

    const { title, content, category } =
        knowledgeSchema.parse(req.body);

    const result = await addKnowledge(
        title,
        content,
        category
    );

    res.status(201).json({
        success: true,
        message: "Knowledge stored successfully",
        data: result
    });
});

// List knowledge chunks
router.get("/", async (req, res) => {

    const result = await getKnowledge();

    res.json({
        success: true,
        data: result
    });
});

// Delete a document
router.delete("/:id", async (req, res) => {

    const id = z.string().uuid().parse(req.params.id);

    const result = await deleteKnowledge(id);

    res.json({
        success: true,
        message: "Document deletion processed",
        data: result
    });
});

export default router;