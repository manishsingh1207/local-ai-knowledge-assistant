import { useState } from "react";

import {
    Files,
    FileText,
    Trash2
} from "lucide-react";

import type { KnowledgePoint } from "../types";

import { deleteKnowledge } from "../services/api";

interface Props {
    points: KnowledgePoint[];
    onDeleted: () => void;
}

export default function KnowledgeList({
    points,
    onDeleted
}: Props) {

    const [deletingId, setDeletingId] =
        useState<string | null>(null);

    const [error, setError] = useState("");

    const documents = Array.from(
        new Map(
            points.map(point => [
                point.payload.documentId,
                point.payload
            ])
        ).values()
    );

    async function handleDelete(id: string) {

        if (!window.confirm("Delete this document and all its chunks?")) {
            return;
        }

        setDeletingId(id);
        setError("");

        try {

            await deleteKnowledge(id);

            onDeleted();

        } catch (err) {

            setError(
                err instanceof Error
                    ? err.message
                    : "Deletion failed"
            );

        } finally {
            setDeletingId(null);
        }
    }

    return (
        <section className="panel">

            <h2 className="section-title">
                <Files size={20} />
                Knowledge Base ({documents.length})
            </h2>

            {documents.length === 0 && (
                <p className="text-sm text-slate-500">
                    No documents available. Add some knowledge.
                </p>
            )}

            {error && (
                <p className="text-sm text-red-600 mb-3">
                    {error}
                </p>
            )}

            <div className="space-y-3">

                {documents.map(doc => (

                    <div
                        key={doc.documentId}
                        className="border border-slate-200
                            rounded-xl p-3 flex gap-3
                            items-start"
                    >

                        <FileText
                            size={20}
                            className="text-indigo-600 shrink-0"
                        />

                        <div className="flex-1 min-w-0">

                            <h3 className="font-semibold
                                text-sm break-words">
                                {doc.title}
                            </h3>

                            <p className="text-xs text-slate-500 mt-1">
                                {doc.category} ·
                                {" "}{doc.totalChunks} chunk(s)
                            </p>

                            <p className="text-xs text-slate-500 mt-2
                                line-clamp-2">
                                {doc.content}
                            </p>

                        </div>

                        <button
                            type="button"
                            aria-label={`Delete ${doc.title}`}
                            disabled={
                                deletingId !== null
                            }
                            onClick={() =>
                                handleDelete(doc.documentId)
                            }
                            className="text-red-500
                                hover:text-red-700
                                disabled:opacity-50"
                        >
                            <Trash2 size={17} />
                        </button>

                    </div>
                ))}

            </div>
        </section>
    );
}