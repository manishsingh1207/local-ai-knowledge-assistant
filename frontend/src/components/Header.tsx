import { RefreshCw } from "lucide-react";

interface HeaderProps {
    connected: boolean;
    loading?: boolean;
    onRefresh?: () => void;
}

export default function Header({
    connected,
    loading = false,
    onRefresh
}: HeaderProps) {
    return (
        <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded bg-zinc-900 text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                        KA
                    </span>
                    <div className="flex items-baseline gap-2 min-w-0">
                        <h1 className="text-sm font-semibold text-zinc-900 truncate">
                            Knowledge Assistant
                        </h1>
                        <span className="text-xs text-zinc-400 hidden sm:inline">
                            Local RAG · Ollama · Qdrant
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                    <div className="hidden md:flex items-center gap-1.5 text-xs font-mono text-zinc-600">
                        <span className="bg-zinc-100 border border-zinc-200/80 px-2 py-0.5 rounded">
                            Qdrant
                        </span>
                        <span className="bg-zinc-100 border border-zinc-200/80 px-2 py-0.5 rounded">
                            MCP
                        </span>
                    </div>

                    <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md border ${
                            connected
                                ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                : "bg-red-50 text-red-700 border-red-200"
                        }`}
                    >
                        <span
                            className={`w-1.5 h-1.5 rounded-full ${
                                connected ? "bg-emerald-600" : "bg-red-600"
                            }`}
                        />
                        {connected ? "API Online" : "API Offline"}
                    </span>

                    {onRefresh && (
                        <button
                            type="button"
                            onClick={onRefresh}
                            disabled={loading}
                            className="secondary-btn"
                            title="Refresh data"
                        >
                            <RefreshCw
                                size={13}
                                className={loading ? "animate-spin" : ""}
                            />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
