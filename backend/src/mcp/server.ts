import "dotenv/config";

import {
    McpServer
} from "@modelcontextprotocol/sdk/server/mcp.js";

import {
    StdioServerTransport
} from "@modelcontextprotocol/sdk/server/stdio.js";

import { z } from "zod";

import {
    addKnowledge,
    getKnowledge
} from "../services/knowledge.service.js";

import {
    semanticSearch
} from "../services/search.service.js";

import {
    askQuestion
} from "../services/rag.service.js";

import {
    getCollectionInfo
} from "../services/vector.service.js";

import {
    COLLECTION_NAME
} from "../config/qdrant.js";


// Create MCP Server

const server = new McpServer({
    name: "local-knowledge-assistant",
    version: "1.0.0"
});


// Helper function for tool responses

function toolResponse(data: unknown) {
    return {
        content: [
            {
                type: "text" as const,
                text: JSON.stringify(data, null, 2)
            }
        ]
    };
}


// ========================================
// TOOL 1: Add knowledge
// ========================================

server.registerTool(
    "add_knowledge",
    {
        description: "Add a document to the local knowledge base",

        inputSchema: {
            title: z.string().trim().min(1).max(200),
            content: z.string().trim().min(1).max(10000),
            category: z.string().trim().min(1).max(100)
        }
    },

    async ({ title, content, category }) => {

        const result = await addKnowledge(
            title,
            content,
            category
        );

        return toolResponse(result);
    }
);


// ========================================
// TOOL 2: List knowledge
// ========================================

server.registerTool(
    "list_knowledge",
    {
        description: "List stored knowledge documents and chunks",

        inputSchema: {}
    },

    async () => {

        const result = await getKnowledge();

        return toolResponse(result);
    }
);


// ========================================
// TOOL 3: Semantic search
// ========================================

server.registerTool(
    "search_knowledge",
    {
        description: "Search the knowledge base using semantic similarity",

        inputSchema: {
            question: z.string().trim().min(1).max(2000),

            limit: z.number()
                .int()
                .min(1)
                .max(10)
                .default(3),

            category: z.string().optional(),

            scoreThreshold: z.number()
                .min(-1)
                .max(1)
                .optional()
        }
    },

    async ({
        question,
        limit,
        category,
        scoreThreshold
    }) => {

        const results = await semanticSearch(question, {
            limit,
            category,
            scoreThreshold
        });

        return toolResponse(results);
    }
);


// ========================================
// TOOL 4: Ask a question using RAG
// ========================================

server.registerTool(
    "ask_question",
    {
        description: "Generate an answer using the local RAG pipeline",

        inputSchema: {
            question: z.string().trim().min(1).max(2000),

            limit: z.number()
                .int()
                .min(1)
                .max(5)
                .default(3),

            category: z.string().optional(),

            scoreThreshold: z.number()
                .min(-1)
                .max(1)
                .default(0.5)
        }
    },

    async ({
        question,
        limit,
        category,
        scoreThreshold
    }) => {

        const result = await askQuestion(question, {
            limit,
            category,
            scoreThreshold
        });

        return toolResponse(result);
    }
);


// ========================================
// RESOURCE 1: Knowledge documents
// ========================================

server.registerResource(
    "knowledge-documents",

    "knowledge://documents",

    {
        description: "Documents stored in the local knowledge base",
        mimeType: "application/json"
    },

    async (uri) => {

        const result = await getKnowledge();

        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: "application/json",
                    text: JSON.stringify(result, null, 2)
                }
            ]
        };
    }
);


// ========================================
// RESOURCE 2: Database statistics
// ========================================

server.registerResource(
    "knowledge-stats",

    "knowledge://stats",

    {
        description: "Qdrant knowledge collection information",
        mimeType: "application/json"
    },

    async (uri) => {

        const result = await getCollectionInfo(
            COLLECTION_NAME
        );

        return {
            contents: [
                {
                    uri: uri.href,
                    mimeType: "application/json",
                    text: JSON.stringify(result, null, 2)
                }
            ]
        };
    }
);


// ========================================
// PROMPT 1: Interview preparation
// ========================================

server.registerPrompt(
    "interview_preparation",

    {
        description: "Generate a technical interview preparation prompt",

        argsSchema: {
            topic: z.string().min(1)
        }
    },

    ({ topic }) => ({
        messages: [
            {
                role: "user",

                content: {
                    type: "text",

                    text: `
Prepare me for a software engineering
interview on the topic: ${topic}.

Explain:
1. Definition
2. Working mechanism
3. Practical example
4. Common interview questions
5. Real-world use cases

Use the knowledge base whenever relevant.
`
                }
            }
        ]
    })
);


// ========================================
// START MCP SERVER
// ========================================

async function startMcpServer() {

    const transport = new StdioServerTransport();

    await server.connect(transport);

    console.error(
        "Local Knowledge Assistant MCP Server started"
    );
}

startMcpServer().catch(error => {
    console.error("MCP Server failed:", error);
    process.exit(1);
});