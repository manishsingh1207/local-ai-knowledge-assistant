import { FileSearch } from "lucide-react";

import type { SearchResult } from "../types";

interface Props {
    source: SearchResult;
}

export default function SourceCard({ source }: Props) {

    const score = source.score;

    const barWidth = Math.max(
        0,
        Math.min(100, score * 100)
    );

    return (
        <article className="border border-slate-200
            rounded-xl p-4 bg-slate-50">

            <div className="flex items-start
                justify-between gap-3">

                <div className="flex items-center gap-2">

                    <FileSearch
                        size={18}
                        className="text-indigo-600 shrink-0"
                    />

                    <h4 className="font-semibold text-sm">

                        [{source.sourceId ?? source.rank}]
                        {" "}{source.title}

                    </h4>
                </div>

                <span className="text-sm font-semibold
                    text-emerald-700">

                    {score.toFixed(4)}

                </span>
            </div>

            <p className="text-xs text-slate-500 mt-2">
                Category: {source.category}
            </p>

            <p className="text-sm text-slate-700
                leading-relaxed mt-3 whitespace-pre-wrap">

                {source.content}

            </p>

            <div className="mt-3 h-2 bg-slate-200
                rounded-full overflow-hidden">

                <div
                    className="h-full bg-emerald-500
                        rounded-full"
                    style={{
                        width: `${barWidth}%`
                    }}
                />

            </div>

            <p className="text-xs text-slate-500 mt-1">
                Cosine similarity score
            </p>

        </article>
    );
}