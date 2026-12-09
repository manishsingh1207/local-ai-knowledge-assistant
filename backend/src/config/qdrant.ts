import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";

export const qdrant = new QdrantClient({
    url: process.env.QDRANT_URL || "http://localhost:6333"
});

export const COLLECTION_NAME =
    process.env.QDRANT_COLLECTION || "knowledge_base";

export const DEMO_COLLECTION = "knowledge_demo";

export const VECTOR_SIZE = 768;