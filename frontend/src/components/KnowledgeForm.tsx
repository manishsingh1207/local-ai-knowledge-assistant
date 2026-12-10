import { useState } from "react";
import type { FormEvent } from "react";

import { LoaderCircle, Plus } from "lucide-react";

import { addKnowledge } from "../services/api";

interface Props {
    onAdded: () => void;
}

export default function KnowledgeForm({ onAdded }: Props) {
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [content, setContent] = useState("");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();

        setLoading(true);
        setMessage("");
        setError("");

        try {
            await addKnowledge({ title, category, content });

            setMessage("Document indexed and stored.");
            setTitle("");
            setCategory("");
            setContent("");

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
                <h2>Add Document</h2>
                <span className="text-xs font-normal text-zinc-400">
                    Auto-chunked &amp; embedded
                </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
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
                    <label className="field-label" htmlFor="doc-category">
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
                    <label className="field-label" htmlFor="doc-content">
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
