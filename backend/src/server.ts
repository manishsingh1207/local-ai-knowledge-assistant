import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import vectorRoutes from "./routes/vector.routes.js";
import { ZodError } from "zod";
import type { ErrorRequestHandler } from "express";
import embeddingRoutes from "./routes/embedding.routes.js";
import knowledgeRoutes from "./routes/knowledge.routes.js";
import searchRoutes from "./routes/search.routes.js";
import chatRoutes from "./routes/chat.routes.js";

import {
    initializeCollections
} from "./services/vector.service.js";

dotenv.config();

const app = express();

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json());
app.use("/api/vectors", vectorRoutes);
app.use("/api/embeddings", embeddingRoutes);
app.use("/api/knowledge", knowledgeRoutes);
app.use("/api/search", searchRoutes);
app.use("/api/ask", chatRoutes);

const PORT = Number(process.env.PORT) || 3000;

app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Local AI Knowledge Assistant API"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "healthy",
        timestamp: new Date().toISOString()
    });
});

async function startServer() {
    try {
        await initializeCollections();

        app.listen(PORT, "127.0.0.1", () => {
            console.log(
                `Server running at http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
}

startServer();

const errorHandler: ErrorRequestHandler = (
    error, req, res, next
) => {
    if (error instanceof ZodError) {
        res.status(400).json({
            success: false,
            message: "Invalid input",
            errors: error.issues
        });
        return;
    }

    console.error(error);

    res.status(500).json({
        success: false,
        message: "Vector database operation failed"
    });
};

app.use(errorHandler);