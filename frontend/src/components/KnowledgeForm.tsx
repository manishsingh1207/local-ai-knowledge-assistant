import { useState } from "react";
import type { FormEvent } from "react";

import { Code2, FileText, LoaderCircle, Plus } from "lucide-react";

import { addKnowledge } from "../services/api";
import type { KnowledgeInput } from "../types";

interface Props {
    onAdded: () => void;
}

type InputMode = "form" | "json";

const JSON_PLACEHOLDER = `{
  "title": "RAG Architecture",
  "category": "AI",
  "content": "Retrieval-Augmented Generation retrieves relevant documents from a knowledge source and provides them as context to a language model."
}`;

function parseKnowledgeJson(raw: string): KnowledgeInput {
    let parsed: unknown;
    try {
        parsed = JSON.parse(raw);
    } catch {
        throw new Error("Invalid JSON syntax. Please check your formatting.");
    }

    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
        throw new Error("JSON must be an object with title, category, and content.");
    }

    const record = parsed as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title.trim() : "";
    const category =
        typeof record.category === "string" ? record.category.trim() : "";
    const content =
        typeof record.content === "string" ? record.content.trim() : "";

    if (!title || !category || !content) {
        throw new Error(
            'JSON must include non-empty string fields: "title", "category", and "content".'
        );
    }

    if (title.length > 200) {
        throw new Error("Title must be 200 characters or fewer.");
    }
    if (category.length > 100) {
        throw new Error("Category must be 100 characters or fewer.");
    }
    if (content.length > 10000) {
        throw new Error("Content must be 10,000 characters or fewer.");
    }

    return { title, category, content };
}

export default function KnowledgeForm({ onAdded }: Props) {
    const [inputMode, setInputMode] = useState<InputMode>("form");

    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [content, setContent] = useState("");
    const [jsonInput, setJsonInput] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    function switchMode(nextMode: InputMode) {
        setInputMode(nextMode);
        setMessage("");
        setError("");
    }

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            const payload: KnowledgeInput =
                inputMode === "json"
                    ? parseKnowledgeJson(jsonInput)
                    : { title, category, content };

            await addKnowledge(payload);

            setMessage("Document indexed and stored.");
            if (inputMode === "json") {
                setJsonInput("");
            } else {
                setTitle("");
                setCategory("");
                setContent("");
            }

            onAdded();
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to store knowledge"
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="panel">
            <div className="section-title">
                <div>
                    <h2>Add Document</h2>
                    <span className="text-xs font-normal text-zinc-400">
                        Auto-chunked &amp; embedded
                    </span>
                </div>

                <div className="flex bg-zinc-100 border border-zinc-200/80 rounded-md p-0.5">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => switchMode("form")}
                        className={`mode-btn px-2.5 py-1 ${
                            inputMode === "form" ? "active-mode" : ""
                        }`}
                    >
                        <FileText size={13} />
                        Form
                    </button>
                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => switchMode("json")}
                        className={`mode-btn px-2.5 py-1 ${
                            inputMode === "json" ? "active-mode" : ""
                        }`}
                    >
                        <Code2 size={13} />
                        JSON
                    </button>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
                {inputMode === "form" ? (
                    <>
                        <div>
                            <label className="field-label" htmlFor="doc-title">
                                Title
                            </label>
                            <input
                                id="doc-title"
                                className="field"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="e.g. How to set up a RAG Pipeline"
                                maxLength={200}
                                required
                            />
                        </div>

                        <div>
                            <label
                                className="field-label"
                                htmlFor="doc-category"
                            >
                                Category
                            </label>
                            <input
                                id="doc-category"
                                className="field"
                                value={category}
                                onChange={e => setCategory(e.target.value)}
                                placeholder="e.g. Backend, DevOps, AI"
                                maxLength={100}
                                required
                            />
                        </div>

                        <div>
                            <label
                                className="field-label"
                                htmlFor="doc-content"
                            >
                                Content
                            </label>
                            <textarea
                                id="doc-content"
                                className="field min-h-32 resize-y"
                                value={content}
                                onChange={e => setContent(e.target.value)}
                                placeholder="Paste notes, documentation, or reference text..."
                                maxLength={10000}
                                required
                            />
                        </div>
                    </>
                ) : (
                    <div>
                        <label className="field-label" htmlFor="doc-json">
                            Document JSON
                        </label>
                        <textarea
                            id="doc-json"
                            className="field min-h-48 resize-y font-mono text-xs leading-relaxed"
                            value={jsonInput}
                            onChange={e => setJsonInput(e.target.value)}
                            placeholder={JSON_PLACEHOLDER}
                            spellCheck={false}
                            required
                        />
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="primary-btn w-full"
                >
                    {loading ? (
                        <LoaderCircle size={15} className="animate-spin" />
                    ) : (
                        <Plus size={15} />
                    )}
                    {loading ? "Indexing..." : "Index & Store"}
                </button>

                {message && (
                    <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-3 py-2">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2">
                        {error}
                    </p>
                )}
            </form>
        </section>
    );
}
