import { useState } from "react";

import { FileText, Trash2 } from "lucide-react";

import type { KnowledgePoint } from "../types";
import { deleteKnowledge } from "../services/api";

interface Props {
    points: KnowledgePoint[];
    onDeleted: () => void;
}

export default function KnowledgeList({ points, onDeleted }: Props) {
    const [confirmId, setConfirmId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);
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
        setDeletingId(id);
        setError("");

        try {
            await deleteKnowledge(id);
            setConfirmId(null);
            onDeleted();
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Deletion failed"
            );
        } finally {
            setDeletingId(null);
        }
    }

    return (
        <section className="panel">
            <div className="section-title">
                <h2>Indexed Documents</h2>
                <span className="text-xs font-mono font-normal text-zinc-500 tabular-nums">
                    {documents.length}
                </span>
            </div>

            {documents.length === 0 && (
                <p className="text-xs text-zinc-500 py-4 text-center border border-dashed border-zinc-200 rounded-md">
                    No documents indexed yet. Add one above to get started.
                </p>
            )}

            {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded px-3 py-2 mb-3">
                    {error}
                </p>
            )}

            <div className="divide-y divide-zinc-200 border border-zinc-200 rounded-md overflow-hidden">
                {documents.map(doc => {
                    const isConfirming = confirmId === doc.documentId;
                    const isDeleting = deletingId === doc.documentId;

                    return (
                        <div
                            key={doc.documentId}
                            className="p-3 bg-white hover:bg-zinc-50/70 transition-colors flex gap-2.5 items-start"
                        >
                            <FileText
                                size={15}
                                className="text-zinc-400 shrink-0 mt-0.5"
                            />

                            <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-sm text-zinc-900 break-words leading-snug">
                                    {doc.title}
                                </h3>

                                <div className="flex flex-wrap items-center gap-1.5 mt-1 text-xs text-zinc-500">
                                    <span className="bg-zinc-100 text-zinc-700 px-1.5 py-0.5 rounded font-medium">
                                        {doc.category}
                                    </span>
                                    <span>·</span>
                                    <span className="font-mono tabular-nums">
                                        {doc.totalChunks} {doc.totalChunks === 1 ? "chunk" : "chunks"}
                                    </span>
                                </div>

                                <p className="text-xs text-zinc-500 mt-1.5 line-clamp-2 leading-relaxed">
                                    {doc.content}
                                </p>
                            </div>

                            <div className="shrink-0 flex items-center gap-1">
                                {isConfirming ? (
                                    <>
                                        <button
                                            type="button"
                                            disabled={deletingId !== null}
                                            onClick={() => void handleDelete(doc.documentId)}
                                            className="text-xs font-medium text-white bg-red-600 hover:bg-red-700 px-2 py-1 rounded transition-colors disabled:opacity-50"
                                        >
                                            {isDeleting ? "..." : "Delete"}
                                        </button>
                                        <button
                                            type="button"
                                            disabled={deletingId !== null}
                                            onClick={() => setConfirmId(null)}
                                            className="text-xs text-zinc-600 hover:text-zinc-900 px-1.5 py-1 rounded"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        type="button"
                                        aria-label={`Delete ${doc.title}`}
                                        disabled={deletingId !== null}
                                        onClick={() => setConfirmId(doc.documentId)}
                                        className="p-1 text-zinc-400 hover:text-red-600 rounded transition-colors disabled:opacity-50"
                                        title="Delete document"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
