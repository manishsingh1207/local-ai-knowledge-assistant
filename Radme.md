current AI project technology stack
Technology	Category	Responsibility
Node.js	Runtime	Backend execution
Express.js	Backend framework	REST APIs
TypeScript	Programming language	Type safety
Ollama	AI model runtime	Local model execution
Nomic Embed Text	Embedding model	Text-to-vector conversion
Qwen 2.5 0.5B	Generative language model	Answer generation
Qdrant	Vector database	Vector storage and retrieval
RAG	AI architecture	Context-aware answer generation
MCP	Communication protocol	Standardized tool and resource integration
Docker	Containerization	Running database infrastructure

local-ai-knowledge-assistant/
├── .git/                  <-- single Git repo for GitHub
├── .gitignore             <-- (optional) shared root ignores
├── README.md              <-- rename Radme.md -> README.md
├── docker-compose.yml     <-- (later) runs backend + frontend + qdrant/ollama together
├── backend/
│   ├── Dockerfile         <-- builds backend Docker image
│   ├── .dockerignore      <-- excludes node_modules, .env, etc.
│   └── ...
└── frontend/
    ├── Dockerfile         <-- builds frontend Docker image
    ├── .dockerignore      <-- excludes node_modules, dist, etc.
    └── ...