import { useEffect, useState } from "react";

import Header from "./components/Header";
import KnowledgeForm from "./components/KnowledgeForm";
import KnowledgeList from "./components/KnowledgeList";
import ChatBox from "./components/ChatBox";

import { checkHealth, getKnowledge } from "./services/api";
import type { KnowledgePoint } from "./types";

const MCP_TOOLS = [
    { name: "add_knowledge", desc: "Chunk & embed document" },
    { name: "list_knowledge", desc: "Inspect stored points" },
    { name: "search_knowledge", desc: "Vector similarity search" },
    { name: "ask_question", desc: "Context-grounded RAG" }
];

export default function App() {
    const [points, setPoints] = useState<KnowledgePoint[]>([]);
    const [connected, setConnected] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function fetchAll() {
        try {
            await checkHealth();
            setConnected(true);
        } catch {
            setConnected(false);
            setError("Cannot connect to the backend API. Make sure the local server is running.");
            setLoading(false);
            return;
        }

        try {
            const result = await getKnowledge();
            setPoints(result.data.points);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load knowledge"
            );
        } finally {
            setLoading(false);
        }
    }

    function loadData() {
        setLoading(true);
        setError("");
        void fetchAll();
    }

    useEffect(() => {
        let cancelled = false;

        async function init() {
            try {
                await checkHealth();
                if (!cancelled) setConnected(true);
            } catch {
                if (!cancelled) {
                    setConnected(false);
                    setError("Cannot connect to the backend API. Make sure the local server is running.");
                    setLoading(false);
                }
                return;
            }

            try {
                const result = await getKnowledge();
                if (!cancelled) setPoints(result.data.points);
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load knowledge"
                    );
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        void init();

        return () => {
            cancelled = true;
        };
    }, []);

    const documentCount = new Set(
        points.map(point => point.payload.documentId)
    ).size;

    const stats = [
        { label: "Documents", value: documentCount },
        { label: "Vector Chunks", value: points.length },
        { label: "Dimensions", value: 768 },
        { label: "MCP Tools", value: MCP_TOOLS.length }
    ];

    return (
        <div className="min-h-screen bg-[#f6f6f4] flex flex-col">
            <Header
                connected={connected}
                loading={loading}
                onRefresh={() => void loadData()}
            />

            <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex-1">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-800 rounded-md px-4 py-3 text-sm mb-5">
                        {error}
                    </div>
                )}

                {/* Compact status strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 bg-white border border-zinc-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 mb-6">
                    {stats.map(stat => (
                        <div key={stat.label} className="px-4 py-3">
                            <p className="text-xs text-zinc-500">
                                {stat.label}
                            </p>
                            <p className="text-lg font-semibold text-zinc-900 tabular-nums mt-0.5">
                                {stat.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Main workspace */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 space-y-6">
                        <KnowledgeForm onAdded={() => void loadData()} />
                        <KnowledgeList
                            points={points}
                            onDeleted={() => void loadData()}
                        />
                    </div>

                    <div className="lg:col-span-7">
                        <ChatBox />
                    </div>
                </div>

                {/* MCP tools reference */}
                <section className="panel mt-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                        <h2 className="text-sm font-semibold text-zinc-900">
                            MCP Server Tools
                        </h2>
                        <span className="text-xs text-zinc-500">
                            Exposed over STDIO transport for MCP Inspector or TypeScript clients
                        </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {MCP_TOOLS.map(tool => (
                            <div
                                key={tool.name}
                                className="bg-zinc-50 border border-zinc-200/90 rounded-md px-3 py-2.5"
                            >
                                <p className="font-mono text-xs font-medium text-zinc-900 break-all">
                                    {tool.name}
                                </p>
                                <p className="text-xs text-zinc-500 mt-0.5">
                                    {tool.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            </main>

            <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 text-xs text-zinc-400 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70">
                <span>Local AI Knowledge Assistant</span>
                <span>React · TypeScript · Express · Ollama · Qdrant · MCP</span>
            </footer>
        </div>
    );
}
