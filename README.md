# Local AI Knowledge Assistant

A local-first full-stack knowledge assistant that combines Retrieval-Augmented Generation (RAG), semantic search, vector embeddings and the Model Context Protocol (MCP). Add technical notes, search by meaning, and generate answers grounded in your own documents — without external AI APIs or API keys.

**React · TypeScript · Tailwind CSS · Express · Ollama · Qdrant · MCP · Docker**

## Features

- Add, list and delete knowledge documents and their associated vector chunks.
- Generate 768-dimensional embeddings with `nomic-embed-text` using Ollama.
- Search Qdrant using cosine similarity, Top-K, category filters and score thresholds.
- Generate context-aware answers using `qwen2.5:0.5b`, with retrieved sources, token usage and latency.
- Discover and invoke four MCP tools, two resources and one reusable prompt through STDIO.
- Explore RAG and semantic search through a responsive dashboard with contextual information dialogs.
- Run inference and storage locally after initial dependency and model downloads.

## Architecture

```mermaid
flowchart TD
    UI[React dashboard] -->|REST| API[Express API]
    Client[MCP Inspector or TypeScript client] -->|STDIO / JSON-RPC| MCP[MCP server]
    API --> S[Shared TypeScript services]
    MCP --> S
    S --> E[Ollama: nomic-embed-text]
    S --> DB[(Qdrant: knowledge_base)]
    S --> L[Ollama: Qwen 2.5 0.5B]
```

The REST API and MCP server are independent entry points into the same business logic. The browser does not connect directly to the STDIO server.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, TypeScript, Tailwind CSS 4, Lucide React |
| Backend | Node.js, Express 5, TypeScript, Zod |
| Local inference | Ollama JavaScript SDK |
| Embeddings | nomic-embed-text, 768 dimensions |
| Generation | qwen2.5:0.5b |
| Vector database | Qdrant, cosine similarity |
| MCP | Official TypeScript SDK v1, MCP Inspector |
| Infrastructure | Docker, persistent Qdrant volume |

## Getting started

Prerequisites: Node.js 22.12+ on the 22.x line or a compatible newer LTS release, npm, Docker Desktop, and Ollama. Start Docker Desktop and Ollama before continuing. Initial downloads require internet access.

### 1. Obtain the source

Clone your repository or open the existing `local-ai-knowledge-assistant` project folder. Run the remaining commands from that folder unless stated otherwise. Commands below use PowerShell-compatible syntax.

### 2. Start local infrastructure

```powershell
ollama pull nomic-embed-text
ollama pull qwen2.5:0.5b
docker run -d --name qdrant -p 127.0.0.1:6333:6333 -v qdrant_data:/qdrant/storage qdrant/qdrant
```

If the Qdrant container already exists, use `docker start qdrant` instead. The volume preserves stored vectors across container restarts.

### 3. Configure and run the backend

```powershell
cd backend
npm ci
```

Create `backend/.env`:

```dotenv
PORT=5000
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=knowledge_base
OLLAMA_URL=http://localhost:11434
EMBEDDING_MODEL=nomic-embed-text
LLM_MODEL=qwen2.5:0.5b
```

```powershell
npm run build
npm run dev
```

The backend initializes `knowledge_demo` (3 dimensions) and `knowledge_base` (768 dimensions). Check <http://localhost:5000/api/health> and <http://localhost:6333/dashboard>. If there is no lockfile, use `npm install` instead of `npm ci`.

### 4. Configure and run the frontend

In a separate terminal, from the repository root:

```powershell
cd frontend
npm ci
```

Create `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

```powershell
npm run build
npm run dev
```

Open <http://localhost:5173>. The backend CORS configuration allows this origin; update it if the frontend runs on another port.

### 5. Test MCP independently

From `backend/`, after collection initialization:

```powershell
npm run build
npm run mcp:inspect
# Or execute the custom client:
npm run mcp:client
```

Use the authenticated Inspector URL printed in the terminal. For manual STDIO configuration, select command `node` with argument `dist/mcp/server.js`, using the backend directory as the working directory. Express need not remain running for MCP, but Ollama and Qdrant must be available.

## Quick demonstration

Add this document using the dashboard or send it to `POST /api/knowledge`:

```json
{
  "title": "TechNova Leave Policy",
  "category": "HR",
  "content": "TechNova provides 27 paid annual leave days to permanent employees."
}
```

Ask the following question in either mode:

```json
{
  "question": "How many annual leave days do TechNova employees receive?",
  "category": "HR",
  "limit": 1,
  "scoreThreshold": 0.3
}
```

- **Semantic Search** (`POST /api/search`): returns the original policy chunk and similarity score.
- **RAG Assistant** (`POST /api/ask`): generates an answer such as “TechNova employees receive 27 paid annual leave days,” with retrieved sources.

This is fictional sample data. Generated wording, retrieval scores and latency vary by hardware and model behavior.

## API reference

Base URL: `http://localhost:5000/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Express process health |
| POST | `/knowledge` | Chunk, embed and store a document |
| GET | `/knowledge` | List first page of stored chunks |
| DELETE | `/knowledge/:id` | Delete all chunks by document UUID |
| POST | `/embeddings/generate` | Generate a single embedding |
| POST | `/embeddings/batch` | Generate multiple embeddings |
| POST | `/embeddings/compare` | Compare two texts with cosine similarity |
| POST | `/search` | Retrieve relevant chunks |
| POST | `/ask` | Generate a RAG answer |
| GET | `/vectors/collections` | List collections |
| GET | `/vectors/collections/:name` | Inspect collection configuration |
| POST / GET | `/vectors/points` | Upsert / list demo points |
| GET / DELETE | `/vectors/points/:id` | Retrieve / delete a demo point |
| POST | `/vectors/search` | Query manually defined 3D vectors |

## MCP capabilities

| Type | Identifier | Purpose |
|---|---|---|
| Tool | `add_knowledge` | Ingest a document |
| Tool | `list_knowledge` | List stored chunks |
| Tool | `search_knowledge` | Semantic retrieval |
| Tool | `ask_question` | RAG answer generation |
| Resource | `knowledge://documents` | Knowledge data |
| Resource | `knowledge://stats` | Collection information |
| Prompt | `interview_preparation` | Reusable interview prompt template |

## Repository structure

```text
local-ai-knowledge-assistant/
├── backend/
│   ├── src/
│   │   ├── config/       # Ollama and Qdrant clients
│   │   ├── services/     # Vector, embedding, knowledge, search, LLM, RAG
│   │   ├── routes/       # Express endpoints
│   │   ├── utils/        # Chunking, similarity, prompts
│   │   ├── mcp/          # STDIO server and custom client
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/   # Dashboard, forms, chat, source cards, mode info
│   │   ├── services/     # Fetch API wrapper
│   │   ├── types/        # API interfaces
│   │   ├── App.tsx
│   │   └── index.css
│   └── package.json
├── docs/
│   ├── PROJECT_DOCUMENTATION.md
│   ├── INTERVIEW_QA.md
│   └── RESUME_DESCRIPTION.md
└── README.md
```

## Limitations and future improvements

This is a learning prototype, not a production-secured application. It uses word-based chunking, synchronous ingestion, dense-only retrieval, a small local model, first-page listing and non-streaming single-turn responses. Returned sources are retrieved evidence, not independently verified citations. Similarity scores are not correctness probabilities. MCP tool selection is explicit rather than autonomous. Future work includes authentication, tenant filtering, pagination, hybrid search, reranking, evaluation, streaming and remote MCP with appropriate access controls.

## Documentation

- [Technical project documentation](docs/PROJECT_DOCUMENTATION.md)
- [Project-specific interview questions and answers](docs/INTERVIEW_QA.md)
- [Resume descriptions and interview pitch](docs/RESUME_DESCRIPTION.md)

## Author

Manish Singh — Full Stack Software Engineer

License: not specified. Add a license only after selecting the intended distribution terms.
