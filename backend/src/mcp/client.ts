import "dotenv/config";

import path from "node:path";

import {
    Client
} from "@modelcontextprotocol/sdk/client/index.js";

import {
    StdioClientTransport
} from "@modelcontextprotocol/sdk/client/stdio.js";


async function main() {

    // STEP 1: Configure server transport

    const transport = new StdioClientTransport({

        command: process.execPath,

        args: [
            path.resolve("dist/mcp/server.js")
        ]
    });


    // STEP 2: Create MCP client

    const client = new Client({
        name: "local-knowledge-client",
        version: "1.0.0"
    });


    try {

        // STEP 3: Connect to MCP server

        await client.connect(transport);

        console.log("\nConnected to MCP Server");


        // STEP 4: Discover tools

        const tools = await client.listTools();

        console.log("\nAVAILABLE TOOLS:");

        console.log(
            JSON.stringify(tools, null, 2)
        );


        // STEP 5: Discover resources

        const resources = await client.listResources();

        console.log("\nAVAILABLE RESOURCES:");

        console.log(
            JSON.stringify(resources, null, 2)
        );


        // STEP 6: Discover prompts

        const prompts = await client.listPrompts();

        console.log("\nAVAILABLE PROMPTS:");

        console.log(
            JSON.stringify(prompts, null, 2)
        );


        // STEP 7: Execute semantic search tool

        const searchResult = await client.callTool({

            name: "search_knowledge",

            arguments: {
                question: "How can I process jobs in the background?",
                limit: 2
            }
        });

        console.log("\nSEMANTIC SEARCH RESULT:");

        console.log(
            JSON.stringify(searchResult, null, 2)
        );


        // STEP 8: Execute RAG tool

        const ragResult = await client.callTool({

            name: "ask_question",

            arguments: {
                question: "How do Laravel queues work?",
                limit: 1,
                category: "Laravel",
                scoreThreshold: 0.3
            }
        });

        console.log("\nRAG RESULT:");

        console.log(
            JSON.stringify(ragResult, null, 2)
        );


        // STEP 9: Read a resource

        const resource = await client.readResource({
            uri: "knowledge://stats"
        });

        console.log("\nRESOURCE RESULT:");

        console.log(
            JSON.stringify(resource, null, 2)
        );


        // STEP 10: Retrieve a prompt

        const prompt = await client.getPrompt({

            name: "interview_preparation",

            arguments: {
                topic: "Model Context Protocol"
            }
        });

        console.log("\nPROMPT RESULT:");

        console.log(
            JSON.stringify(prompt, null, 2)
        );

    } finally {

        // STEP 11: Close connection

        await client.close();

        console.log("\nMCP connection closed");
    }
}

main().catch(error => {
    console.error("MCP client error:", error);
    process.exitCode = 1;
});