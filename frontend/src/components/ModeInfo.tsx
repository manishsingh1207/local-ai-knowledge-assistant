import { useEffect } from "react";

import { X, Search, ArrowDown, Database, Info, BookOpen } from "lucide-react";

type Mode = "rag" | "search";

interface Props {
    mode: Mode;
    onClose: () => void;
}

const modeInformation = {
    rag: {
        title: "RAG Assistant",
        fullName: "Retrieval-Augmented Generation",
        description:
            "RAG retrieves relevant information from your knowledge base and uses a local language model to generate a context-aware answer.",
        workflow: [
            "User submits a question",
            "Ollama generates a query embedding",
            "Qdrant retrieves relevant document chunks",
            "Retrieved context is combined with the question",
            "Qwen generates a contextual answer",
            "Return answer with source references"
        ],
        model: "qwen2.5:0.5b",
        endpoint: "POST /api/ask",
        output:
            "Generated answer, retrieved sources, similarity scores, token usage and response time.",
        example:
            "You can use Laravel Queues to process email-sending jobs asynchronously without blocking the HTTP request.",
        useCase:
            "Use this mode when you want an explanation, summary or direct answer based on your stored knowledge."
    },
    search: {
        title: "Semantic Search",
        fullName: "Meaning-Based Vector Search",
        description:
            "Semantic Search retrieves relevant documents by comparing their semantic meaning with the user's question instead of relying on exact keyword matching.",
        workflow: [
            "User submits a question",
            "Ollama generates a query embedding",
            "Qdrant compares stored document vectors",
            "Apply Top-K and similarity threshold",
            "Return ranked documents with similarity scores"
        ],
        model: "No generative LLM required",
        endpoint: "POST /api/search",
        output:
            "Relevant document chunks, similarity scores, ranking, metadata and response time.",
        example:
            "1. Laravel Queues — Score: 0.89\n2. Node.js Event Loop — Score: 0.71\n\nThese scores are illustrative.",
        useCase:
            "Use this mode when you want to find original documents or inspect what information is stored in the vector database."
    }
};

export default function ModeInfo({ mode, onClose }: Props) {
    const information = modeInformation[mode];
    const ModeIcon = mode === "rag" ? BookOpen : Search;

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                onClose();
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 bg-zinc-950/40 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="mode-info-title"
                className="bg-white border border-zinc-200 rounded-lg shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
            >
                {/* Modal Header */}
                <div className="sticky top-0 bg-white border-b border-zinc-200 px-5 py-4 flex items-start justify-between gap-4 z-10">
                    <div className="flex items-center gap-3">
                        <div className="bg-zinc-100 border border-zinc-200 text-zinc-800 rounded-md p-2.5">
                            <ModeIcon size={18} />
                        </div>
                        <div>
                            <h2
                                id="mode-info-title"
                                className="text-base font-semibold text-zinc-900"
                            >
                                {information.title}
                            </h2>
                            <p className="text-xs text-zinc-500">
                                {information.fullName}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close information"
                        className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-5 space-y-5">
                    {/* Definition */}
                    <section>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                            What is it?
                        </h3>
                        <p className="text-sm text-zinc-700 leading-relaxed">
                            {information.description}
                        </p>
                    </section>

                    {/* Workflow */}
                    <section>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
                            How does it work?
                        </h3>
                        <div className="flex flex-col items-center gap-1.5">
                            {information.workflow.map((step, index) => (
                                <div
                                    key={step}
                                    className="w-full flex flex-col items-center gap-1.5"
                                >
                                    <div className="w-full bg-zinc-50 border border-zinc-200 rounded-md px-3.5 py-2.5 text-sm text-zinc-800 flex items-center gap-2.5">
                                        <span className="font-mono text-xs font-semibold text-zinc-500 tabular-nums">
                                            0{index + 1}
                                        </span>
                                        <span>{step}</span>
                                    </div>
                                    {index < information.workflow.length - 1 && (
                                        <ArrowDown
                                            size={14}
                                            className="text-zinc-400"
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Technologies and data sources */}
                    <section>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-2.5 flex items-center gap-1.5">
                            <Database size={14} />
                            Technologies &amp; Data Sources
                        </h3>
                        <div className="border border-zinc-200 rounded-md divide-y divide-zinc-200">
                            {[
                                ["Vector Database", "Qdrant"],
                                ["Collection", "knowledge_base"],
                                ["Embedding Model", "nomic-embed-text"],
                                ["Vector Dimensions", "768"],
                                ["AI Runtime", "Ollama"],
                                ["Generative Model", information.model],
                                ["API Endpoint", information.endpoint],
                                ["External AI API", "Not required"]
                            ].map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex flex-wrap justify-between gap-2 px-3.5 py-2.5 text-sm"
                                >
                                    <span className="text-zinc-500">{label}</span>
                                    <span className="font-mono text-xs font-medium text-zinc-900">
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Output */}
                    <section>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                            What does it return?
                        </h3>
                        <p className="text-sm text-zinc-700 leading-relaxed">
                            {information.output}
                        </p>
                    </section>

                    {/* Example */}
                    <section className="bg-zinc-50 border border-zinc-200 rounded-md p-4 space-y-2.5">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                            Practical Example
                        </h3>
                        <div>
                            <p className="text-[11px] font-mono uppercase text-zinc-400 mb-0.5">
                                User Question
                            </p>
                            <p className="text-sm text-zinc-900">
                                How can I send emails in the background?
                            </p>
                        </div>
                        <hr className="border-zinc-200" />
                        <div>
                            <p className="text-[11px] font-mono uppercase text-zinc-400 mb-0.5">
                                Example Response
                            </p>
                            <p className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed">
                                {information.example}
                            </p>
                        </div>
                    </section>

                    {/* Recommendation */}
                    <section className="flex items-start gap-2.5 bg-zinc-50 border border-zinc-200 border-l-2 border-l-zinc-900 rounded-md p-3.5">
                        <Info
                            size={16}
                            className="text-zinc-700 shrink-0 mt-0.5"
                        />
                        <div>
                            <h3 className="font-semibold text-xs text-zinc-900 mb-0.5">
                                When should you use it?
                            </h3>
                            <p className="text-sm text-zinc-600 leading-relaxed">
                                {information.useCase}
                            </p>
                        </div>
                    </section>

                    <button
                        type="button"
                        onClick={onClose}
                        className="primary-btn w-full"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
