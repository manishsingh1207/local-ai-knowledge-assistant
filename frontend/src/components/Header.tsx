import {
    BrainCircuit,
    Database,
    Network
} from "lucide-react";

interface HeaderProps {
    connected: boolean;
}

export default function Header({
    connected
}: HeaderProps) {

    return (
        <header className="bg-slate-950 text-white
            border-b border-slate-800">

            <div className="max-w-7xl mx-auto px-6 py-5
                flex flex-wrap items-center justify-between
                gap-4">

                <div className="flex items-center gap-3">

                    <BrainCircuit
                        size={36}
                        className="text-indigo-400"
                    />

                    <div>
                        <h1 className="text-xl font-bold">
                            Local AI Knowledge Assistant
                        </h1>

                        <p className="text-sm text-slate-400">
                            RAG · MCP · Ollama · Qdrant
                        </p>
                    </div>

                </div>

                <div className="flex items-center gap-4
                    text-sm">

                    <span className="flex items-center gap-2">
                        <Database size={16} />
                        Qdrant
                    </span>

                    <span className="flex items-center gap-2">
                        <Network size={16} />
                        MCP
                    </span>

                    <span className={
                        connected
                            ? "text-green-400"
                            : "text-red-400"
                    }>
                        ● {connected
                            ? "API Online"
                            : "API Offline"}
                    </span>

                </div>
            </div>
        </header>
    );
}