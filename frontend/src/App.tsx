import { useEffect, useState } from "react";

import {
    Database,
    Files,
    Network,
    Binary,
    RefreshCw
} from "lucide-react";

import Header from "./components/Header";
import KnowledgeForm from "./components/KnowledgeForm";
import KnowledgeList from "./components/KnowledgeList";
import ChatBox from "./components/ChatBox";

import {
    checkHealth,
    getKnowledge
} from "./services/api";

import type { KnowledgePoint } from "./types";

export default function App() {

    const [points, setPoints] =
        useState<KnowledgePoint[]>([]);

    const [connected, setConnected] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadData() {

        setLoading(true);
        setError("");

        try {

            await checkHealth();

            setConnected(true);

        } catch {

            setConnected(false);
            setError("Cannot connect to the backend API.");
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

    useEffect(() => {

        void loadData();

    }, []);

    const documentCount = new Set(
        points.map(point =>
            point.payload.documentId
        )
    ).size;

    const stats = [
        {
            label: "Documents Loaded",
            value: documentCount,
            icon: Files
        },
        {
            label: "Vector Points Loaded",
            value: points.length,
            icon: Database
        },
        {
            label: "Vector Dimensions",
            value: 768,
            icon: Binary
        },
        {
            label: "Configured MCP Tools",
            value: 4,
            icon: Network
        }
    ];

    return (
        <div className="min-h-screen bg-slate-100">

            <Header connected={connected} />

            <main className="max-w-7xl mx-auto
                px-4 sm:px-6 py-8">

                <div className="flex flex-wrap
                    items-center justify-between
                    gap-3 mb-6">

                    <div>

                        <h2 className="text-2xl font-bold
                            text-slate-900">

                            AI Engineering Dashboard

                        </h2>

                        <p className="text-sm text-slate-500 mt-1">

                            Explore embeddings, vector search,
                            RAG and MCP locally.

                        </p>

                    </div>

                    <button
                        onClick={() => void loadData()}
                        disabled={loading}
                        className="secondary-btn"
                    >

                        <RefreshCw
                            size={16}
                            className={
                                loading ? "animate-spin" : ""
                            }
                        />

                        Refresh

                    </button>

                </div>

                {error && (
                    <div className="bg-red-50 border
                        border-red-200 text-red-700
                        rounded-xl p-4 mb-6">

                        {error}

                    </div>
                )}

                {/* Dashboard statistics */}

                <div className="grid grid-cols-2
                    lg:grid-cols-4 gap-4 mb-6">

                    {stats.map(stat => {

                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="panel"
                            >

                                <Icon
                                    size={24}
                                    className="text-indigo-600 mb-3"
                                />

                                <p className="text-3xl font-bold
                                    text-slate-900">

                                    {stat.value}

                                </p>

                                <p className="text-sm
                                    text-slate-500 mt-1">

                                    {stat.label}

                                </p>

                            </div>
                        );
                    })}

                </div>

                {/* Main dashboard */}

                <div className="grid grid-cols-1
                    lg:grid-cols-3 gap-6 items-start">

                    <div className="space-y-6">

                        <KnowledgeForm
                            onAdded={() => void loadData()}
                        />

                        <KnowledgeList
                            points={points}
                            onDeleted={() => void loadData()}
                        />

                    </div>

                    <div className="lg:col-span-2">

                        <ChatBox />

                    </div>

                </div>

                {/* MCP information */}

                <section className="panel mt-6">

                    <h2 className="section-title">

                        <Network size={22} />

                        MCP Server Capabilities

                    </h2>

                    <p className="text-sm text-slate-600 mb-4">

                        These tools are exposed by our independent
                        MCP server using STDIO transport.

                        Test them with MCP Inspector or the
                        TypeScript MCP client.

                    </p>

                    <div className="grid grid-cols-1
                        sm:grid-cols-2 lg:grid-cols-4 gap-3">

                        {[
                            "add_knowledge",
                            "list_knowledge",
                            "search_knowledge",
                            "ask_question"
                        ].map(tool => (

                            <div
                                key={tool}
                                className="bg-slate-50 border
                                    border-slate-200 rounded-lg
                                    p-3 font-mono text-sm
                                    break-all"
                            >

                                {tool}

                            </div>

                        ))}

                    </div>

                </section>

                <footer className="text-center text-xs
                    text-slate-500 mt-8">

                    Local AI Knowledge Assistant —
                    React, TypeScript, Express,
                    Ollama, Qdrant and MCP

                </footer>

            </main>
        </div>
    );
}