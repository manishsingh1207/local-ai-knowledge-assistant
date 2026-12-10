import type { SearchResult } from "../types";

interface Props {
    source: SearchResult;
}

export default function SourceCard({ source }: Props) {
    const score = source.score;
    const barWidth = Math.max(0, Math.min(100, score * 100));

    return (
        <article className="border border-zinc-200 rounded-md p-3.5 bg-white">
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs text-zinc-500 bg-zinc-100 px-1.5 py-0.5 rounded shrink-0">
                        [{source.sourceId ?? source.rank}]
                    </span>
                    <h4 className="font-medium text-sm text-zinc-900 truncate">
                        {source.title}
                    </h4>
                    <span className="text-xs text-zinc-600 bg-zinc-100 px-1.5 py-0.5 rounded shrink-0">
                        {source.category}
                    </span>
                </div>

                <span
                    className="font-mono text-xs font-medium text-zinc-700 tabular-nums shrink-0"
                    title="Cosine similarity score"
                >
                    {score.toFixed(4)}
                </span>
            </div>

            <p className="text-sm text-zinc-700 leading-relaxed mt-2.5 whitespace-pre-wrap break-words">
                {source.content}
            </p>

            <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 h-1 bg-zinc-100 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-zinc-700 rounded-full"
                        style={{ width: `${barWidth}%` }}
                    />
                </div>
                <span className="text-[11px] font-mono text-zinc-400 tabular-nums">
                    {(barWidth).toFixed(0)}%
                </span>
            </div>
        </article>
    );
}
