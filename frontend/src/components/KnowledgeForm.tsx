import { useState } from "react";
import type { FormEvent } from "react";

import {
    PlusCircle,
    LoaderCircle
} from "lucide-react";

import { addKnowledge } from "../services/api";

interface Props {
    onAdded: () => void;
}

export default function KnowledgeForm({
    onAdded
}: Props) {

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

            await addKnowledge({
                title,
                category,
                content
            });

            setMessage("Knowledge stored successfully.");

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

            <h2 className="section-title">
                <PlusCircle size={20} />
                Add Knowledge
            </h2>

            <form onSubmit={handleSubmit}
                className="space-y-4">

                <div>
                    <label className="field-label">
                        Document Title
                    </label>

                    <input
                        className="field"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        placeholder="Laravel Queues"
                        maxLength={200}
                        required
                    />
                </div>

                <div>
                    <label className="field-label">
                        Category
                    </label>

                    <input
                        className="field"
                        value={category}
                        onChange={e => setCategory(e.target.value)}
                        placeholder="Laravel, AI, DevOps..."
                        maxLength={100}
                        required
                    />
                </div>

                <div>
                    <label className="field-label">
                        Knowledge Content
                    </label>

                    <textarea
                        className="field min-h-36 resize-y"
                        value={content}
                        onChange={e => setContent(e.target.value)}
                        placeholder="Enter document content..."
                        maxLength={10000}
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="primary-btn w-full"
                >
                    {loading && (
                        <LoaderCircle
                            size={18}
                            className="animate-spin"
                        />
                    )}

                    {loading
                        ? "Generating Embeddings..."
                        : "Generate Embeddings & Store"}
                </button>

                {message && (
                    <p className="text-sm text-green-700">
                        {message}
                    </p>
                )}

                {error && (
                    <p className="text-sm text-red-600">
                        {error}
                    </p>
                )}

            </form>
        </section>
    );
}