import { Router } from "express";
import { z } from "zod";

import {
    getCollections,
    getCollectionInfo,
    upsertPoint,
    getPoints,
    getPoint,
    deletePoint,
    searchPoints
} from "../services/vector.service.js";

const router = Router();

const idSchema = z.coerce.number()
    .int()
    .nonnegative()
    .max(Number.MAX_SAFE_INTEGER);

const vectorSchema = z.array(z.number())
    .length(3)
    .refine(
        vector => vector.some(value => value !== 0),
        "Vector cannot contain only zeros"
    );

const pointSchema = z.object({
    id: z.number().int().nonnegative()
        .max(Number.MAX_SAFE_INTEGER),
    vector: vectorSchema,
    payload: z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        category: z.string().min(1)
    })
});

// GET: List collections
router.get("/collections", async (req, res) => {
    const result = await getCollections();
    res.json(result);
});

// GET: Collection information
router.get("/collections/:name", async (req, res) => {
    const result = await getCollectionInfo(req.params.name);
    res.json(result);
});

// POST: Insert or update a point
router.post("/points", async (req, res) => {
    const { id, vector, payload } =
        pointSchema.parse(req.body);

    const result = await upsertPoint(id, vector, payload);

    res.json({
        success: true,
        message: "Point stored successfully",
        data: result
    });
});

// GET: List points
router.get("/points", async (req, res) => {
    const result = await getPoints();
    res.json(result);
});

// GET: Retrieve a single point
router.get("/points/:id", async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const result = await getPoint(id);

    if (!result) {
        res.status(404).json({
            message: "Point not found"
        });
        return;
    }

    res.json(result);
});

// POST: Similarity search
router.post("/search", async (req, res) => {
    const vector = vectorSchema.parse(req.body.vector);
    const result = await searchPoints(vector);

    res.json(result);
});

// DELETE: Delete point
router.delete("/points/:id", async (req, res) => {
    const id = idSchema.parse(req.params.id);
    const result = await deletePoint(id);

    res.json({
        success: true,
        data: result
    });
});

export default router;