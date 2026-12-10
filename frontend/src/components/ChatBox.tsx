import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";

import { Search, Send, LoaderCircle, Clock, Info } from "lucide-react";

import { askQuestion, searchKnowledge } from "../services/api";
import type { RagResponse, SearchResult } from "../types";
import ModeInfo from "./ModeInfo";
import SourceCard from "./SourceCard";

type Mode = "rag" | "search";

export default function ChatBox() {
    const [mode, setMode] = useState<Mode>("rag");
    const [infoMode, setInfoMode] = useState<Mode | null>(null);

    const [question, setQuestion] = useState("");
    const [category, setCategory] = useState("");

    const [limit, setLimit] = useState(3);
    const [threshold, setThreshold] = useState(0.5);

    const [answer, setAnswer] = useState<RagResponse | null>(null);
    const [sources, setSources] = useState<SearchResult[]>([]);
    const [submittedQuestion, setSubmittedQuestion] = useState("");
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

    async function submitQuery() {
        const currentQuestion = question.trim();
        if (!currentQuestion || loading) return;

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
            ...(category.trim() ? { category: category.trim() } : {})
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
                err instanceof Error ? err.message : "Request failed"
            );
        } finally {
            setLoading(false);
        }
    }

    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        void submitQuery();
    }

    function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
        if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
            e.preventDefault();
            void submitQuery();
        }
    }

    return (
        <section className="panel space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-zinc-900">
                    Query Workspace
                </h2>

                <div className="flex gap-1 bg-zinc-100 border border-zinc-200/80 rounded-md p-0.5 w-full sm:w-auto">
                    <div
                        className={`flex-1 sm:flex-initial flex items-center rounded transition-colors ${
                            mode === "rag"
                                ? "bg-white text-zinc-900 shadow-xs border border-zinc-200/80"
                                : "text-zinc-600 hover:text-zinc-900"
                        }`}
                    >
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => changeMode("rag")}
                            className="flex-1 flex items-center justify-center gap-1.5 pl-3 pr-1.5 py-1.5 text-xs font-medium disabled:opacity-45"
                        >
                            RAG Assistant
                        </button>
                        <button
                            type="button"
                            onClick={() => setInfoMode("rag")}
                            title="Learn about RAG Assistant"
                            aria-label="Information about RAG Assistant"
                            className="p-1.5 mr-0.5 rounded text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                        >
                            <Info size={14} />
                        </button>
                    </div>

                    <div
                        className={`flex-1 sm:flex-initial flex items-center rounded transition-colors ${
                            mode === "search"
                                ? "bg-white text-zinc-900 shadow-xs border border-zinc-200/80"
                                : "text-zinc-600 hover:text-zinc-900"
                        }`}
                    >
                        <button
                            type="button"
                            disabled={loading}
                            onClick={() => changeMode("search")}
                            className="flex-1 flex items-center justify-center gap-1.5 pl-3 pr-1.5 py-1.5 text-xs font-medium disabled:opacity-45"
                        >
                            <Search size={13} />
                            Semantic Search
                        </button>
                        <button
                            type="button"
                            onClick={() => setInfoMode("search")}
                            title="Learn about Semantic Search"
                            aria-label="Information about Semantic Search"
                            className="p-1.5 mr-0.5 rounded text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                        >
                            <Info size={14} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Retrieval parameters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-zinc-50 border border-zinc-200/80 rounded-md p-3">
                <div>
                    <label className="field-label" htmlFor="top-k">
                        Top-K Results
                    </label>
                    <select
                        id="top-k"
                        className="field"
                        value={limit}
                        disabled={loading}
                        onChange={e => setLimit(Number(e.target.value))}
                    >
                        {[1, 2, 3, 4, 5].map(value => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="field-label" htmlFor="filter-category">
                        Category Filter
                    </label>
                    <input
                        id="filter-category"
                        className="field"
                        value={category}
                        disabled={loading}
                        placeholder="All categories"
                        onChange={e => setCategory(e.target.value)}
                    />
                </div>

                <div>
                    <label
                        className="field-label flex justify-between"
                        htmlFor="score-threshold"
                    >
                        <span>Min Similarity</span>
                        <span className="font-mono tabular-nums text-zinc-900">
                            {threshold.toFixed(2)}
                        </span>
                    </label>
                    <input
                        id="score-threshold"
                        type="range"
                        min="-1"
                        max="1"
                        step="0.05"
                        value={threshold}
                        disabled={loading}
                        onChange={e => setThreshold(Number(e.target.value))}
                        className="w-full accent-zinc-900 mt-2.5"
                    />
                </div>
            </div>

            {/* Question input */}
            <form onSubmit={handleSubmit} className="space-y-2.5">
                <textarea
                    className="field min-h-24 resize-y"
                    placeholder={
                        mode === "rag"
                            ? "Ask a question about your indexed documents..."
                            : "Enter a query to inspect matching vector chunks..."
                    }
                    value={question}
                    maxLength={2000}
                    disabled={loading}
                    onChange={e => setQuestion(e.target.value)}
                    onKeyDown={handleKeyDown}
                    required
                />

                <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-zinc-400 hidden sm:inline">
                        Press Ctrl+Enter to submit
                    </span>

                    <button
                        type="submit"
                        disabled={loading || !question.trim()}
                        className="primary-btn w-full sm:w-auto ml-auto"
                    >
                        {loading ? (
                            <LoaderCircle size={15} className="animate-spin" />
                        ) : (
                            <Send size={15} />
                        )}
                        {loading
                            ? "Running..."
                            : mode === "rag"
                                ? "Ask Assistant"
                                : "Run Search"}
                    </button>
                </div>
            </form>

            {/* Loading state */}
            {loading && (
                <div className="flex items-center gap-2.5 bg-zinc-50 border border-zinc-200 rounded-md px-4 py-3 text-sm text-zinc-600">
                    <LoaderCircle size={16} className="animate-spin text-zinc-700" />
                    <span>
                        {mode === "rag"
                            ? "Retrieving context and generating answer..."
                            : "Querying vector database..."}
                    </span>
                </div>
            )}

            {/* Error state */}
            {error && (
                <p className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-md px-4 py-3">
                    {error}
                </p>
            )}

            {/* Submitted question */}
            {submittedQuestion && !loading && (
                <div className="border-t border-zinc-200 pt-4">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-1">
                        Query
                    </p>
                    <p className="text-sm font-medium text-zinc-900">
                        {submittedQuestion}
                    </p>
                </div>
            )}

            {/* Answer */}
            {answer && (
                <div className="bg-zinc-50 border border-zinc-200 border-l-2 border-l-zinc-900 rounded-md p-4">
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Answer
                        </span>
                        <span className="font-mono text-xs text-zinc-500">
                            {answer.model ?? "No model"}
                        </span>
                    </div>

                    <p className="text-sm text-zinc-800 leading-relaxed whitespace-pre-wrap break-words">
                        {answer.answer}
                    </p>

                    {answer.usage && (
                        <div className="flex flex-wrap gap-4 border-t border-zinc-200/80 pt-2.5 mt-3 text-xs font-mono text-zinc-500 tabular-nums">
                            <span>in: {answer.usage.inputTokens ?? 0} tok</span>
                            <span>out: {answer.usage.outputTokens ?? 0} tok</span>
                        </div>
                    )}
                </div>
            )}

            {/* Retrieved sources */}
            {hasSearched && (
                <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Retrieved Sources ({sources.length})
                        </h3>
                        <span className="flex items-center gap-1 font-mono text-xs text-zinc-500 tabular-nums">
                            <Clock size={12} />
                            {executionTime} ms
                        </span>
                    </div>

                    {sources.length === 0 ? (
                        <p className="text-xs text-zinc-500 py-4 text-center border border-dashed border-zinc-200 rounded-md">
                            No chunks matched the current similarity threshold.
                        </p>
                    ) : (
                        <div className="space-y-2.5">
                            {sources.map(source => (
                                <SourceCard
                                    key={source.pointId}
                                    source={source}
                                />
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Mode Information Modal */}
            {infoMode !== null && (
                <ModeInfo
                    mode={infoMode}
                    onClose={() => setInfoMode(null)}
                />
            )}
        </section>
    );
}
