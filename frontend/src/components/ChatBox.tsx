import { useState } from "react";
import type { FormEvent } from "react";

import {
    BrainCircuit,
    Search,
    Send,
    LoaderCircle,
    Clock,
    Sparkles
} from "lucide-react";

import {
    askQuestion,
    searchKnowledge
} from "../services/api";

import type {
    RagResponse,
    SearchResult
} from "../types";

import SourceCard from "./SourceCard";

type Mode = "rag" | "search";

export default function ChatBox() {

    const [mode, setMode] = useState<Mode>("rag");

    const [question, setQuestion] = useState("");
    const [category, setCategory] = useState("");

    const [limit, setLimit] = useState(3);
    const [threshold, setThreshold] = useState(0.5);

    const [answer, setAnswer] =
        useState<RagResponse | null>(null);

    const [sources, setSources] =
        useState<SearchResult[]>([]);

    const [submittedQuestion, setSubmittedQuestion] =
        useState("");

    const [executionTime, setExecutionTime] = useState(0);

    const [hasSearched, setHasSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function changeMode(value: Mode) {

        setMode(value);
        setAnswer(null);
        setSources([]);
        setHasSearched(false);
        setSubmittedQuestion("");
        setExecutionTime(0);
        setError("");
    }

    async function handleSubmit(e: FormEvent) {

        e.preventDefault();

        const currentQuestion = question.trim();

        if (!currentQuestion) return;

        setLoading(true);
        setError("");
        setAnswer(null);
        setSources([]);
        setHasSearched(false);
        setSubmittedQuestion(currentQuestion);

        const payload = {
            question: currentQuestion,
            limit,
            scoreThreshold: threshold,
            ...(category.trim()
                ? { category: category.trim() }
                : {})
        };

        try {

            if (mode === "rag") {

                const result = await askQuestion(payload);

                setAnswer(result);
                setSources(result.sources);
                setExecutionTime(result.executionTimeMs);

            } else {

                const result = await searchKnowledge(payload);

                setSources(result.data);
                setExecutionTime(result.executionTimeMs);
            }

            setHasSearched(true);

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Request failed"
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel">

            <h2 className="section-title">
                <BrainCircuit size={23} />
                AI Knowledge Assistant
            </h2>

            {/* Operating mode */}

            <div className="flex gap-2
                bg-slate-100 rounded-xl p-1 mb-5">

                <button
                    disabled={loading}
                    onClick={() => changeMode("rag")}
                    className={`mode-btn ${
                        mode === "rag"
                            ? "active-mode"
                            : ""
                    }`}
                >
                    <Sparkles size={16} />
                    RAG Assistant
                </button>

                <button
                    disabled={loading}
                    onClick={() => changeMode("search")}
                    className={`mode-btn ${
                        mode === "search"
                            ? "active-mode"
                            : ""
                    }`}
                >
                    <Search size={16} />
                    Semantic Search
                </button>

            </div>

            {/* Search configuration */}

            <div className="grid grid-cols-1
                sm:grid-cols-3 gap-3 mb-5">

                <div>
                    <label className="field-label">
                        Top-K
                    </label>

                    <select
                        className="field"
                        value={limit}
                        disabled={loading}
                        onChange={e =>
                            setLimit(Number(e.target.value))
                        }
                    >
                        {[1, 2, 3, 4, 5].map(value => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="field-label">
                        Category
                    </label>

                    <input
                        className="field"
                        value={category}
                        disabled={loading}
                        placeholder="All categories"
                        onChange={e =>
                            setCategory(e.target.value)
                        }
                    />
                </div>

                <div>
                    <label className="field-label">
                        Threshold: {threshold.toFixed(2)}
                    </label>

                    <input
                        type="range"
                        min="-1"
                        max="1"
                        step="0.05"
                        value={threshold}
                        disabled={loading}
                        onChange={e =>
                            setThreshold(Number(e.target.value))
                        }
                        className="w-full accent-indigo-600 mt-3"
                    />
                </div>

            </div>

            {/* User question */}

            {submittedQuestion && (
                <div className="bg-indigo-50 rounded-xl
                    p-4 mb-4">

                    <p className="text-xs font-semibold
                        text-indigo-600 mb-2">
                        YOUR QUESTION
                    </p>

                    <p className="text-sm text-slate-800">
                        {submittedQuestion}
                    </p>

                </div>
            )}

            {/* Loading state */}

            {loading && (
                <div className="flex items-center gap-3
                    bg-slate-50 rounded-xl p-5 mb-4">

                    <LoaderCircle
                        className="animate-spin text-indigo-600"
                    />

                    <span className="text-sm">
                        {mode === "rag"
                            ? "Retrieving context and generating answer..."
                            : "Searching vector database..."}
                    </span>

                </div>
            )}

            {/* Error state */}

            {error && (
                <p className="bg-red-50 text-red-700
                    rounded-xl p-3 mb-4">
                    {error}
                </p>
            )}

            {/* AI-generated answer */}

            {answer && (
                <div className="border border-indigo-200
                    bg-indigo-50/40 rounded-xl p-5 mb-5">

                    <div className="flex items-center gap-2
                        mb-3 font-semibold">

                        <Sparkles
                            size={20}
                            className="text-indigo-600"
                        />

                        AI Answer

                    </div>

                    <p className="text-slate-700
                        leading-relaxed whitespace-pre-wrap
                        break-words">

                        {answer.answer}

                    </p>

                    <div className="flex flex-wrap gap-4
                        border-t border-indigo-100
                        pt-3 mt-4 text-xs text-slate-500">

                        <span>
                            Model: {answer.model ?? "Not invoked"}
                        </span>

                        {answer.usage && (
                            <>
                                <span>
                                    Input tokens:
                                    {" "}{answer.usage.inputTokens ?? 0}
                                </span>

                                <span>
                                    Output tokens:
                                    {" "}{answer.usage.outputTokens ?? 0}
                                </span>
                            </>
                        )}

                    </div>
                </div>
            )}

            {/* Retrieved documents */}

            {hasSearched && (
                <div className="mb-5">

                    <div className="flex flex-wrap
                        items-center justify-between
                        gap-2 mb-3">

                        <h3 className="font-semibold">

                            Retrieved Sources ({sources.length})

                        </h3>

                        <span className="flex items-center gap-1
                            text-xs text-slate-500">

                            <Clock size={14} />

                            {executionTime} ms

                        </span>
                    </div>

                    {sources.length === 0 && (
                        <p className="text-sm text-slate-500">
                            No qualifying documents found.
                        </p>
                    )}

                    <div className="space-y-3">

                        {sources.map(source => (

                            <SourceCard
                                key={source.pointId}
                                source={source}
                            />

                        ))}

                    </div>

                </div>
            )}

            {/* Question input */}

            <form onSubmit={handleSubmit}
                className="space-y-3">

                <textarea
                    className="field min-h-24 resize-y"
                    placeholder="Ask anything about your knowledge base..."
                    value={question}
                    maxLength={2000}
                    disabled={loading}
                    onChange={e =>
                        setQuestion(e.target.value)
                    }
                    required
                />

                <button
                    type="submit"
                    disabled={loading || !question.trim()}
                    className="primary-btn w-full"
                >

                    {loading
                        ? <LoaderCircle
                            size={18}
                            className="animate-spin"
                          />
                        : <Send size={18} />
                    }

                    {loading
                        ? "Processing..."
                        : mode === "rag"
                            ? "Generate AI Answer"
                            : "Search Knowledge Base"
                    }

                </button>

            </form>

        </section>
    );
}