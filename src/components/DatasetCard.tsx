import { Link } from "wouter";
import { Download, Star, Database } from "lucide-react";
import { OnChainBadge } from "./OnChainBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatBytes, formatNumber, timeAgo } from "@/lib/format";
import type { Dataset } from "@pullbase/api-client";

const TASK_COLORS: Record<string, string> = {
  "NLP": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "Vision": "bg-green-500/20 text-green-300 border-green-500/30",
  "Audio": "bg-purple-500/20 text-purple-300 border-purple-500/30",
  "Multimodal": "bg-orange-500/20 text-orange-300 border-orange-500/30",
  "Tabular": "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  "Time-Series": "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  "Other": "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
};

export function DatasetCardSkeleton() {
  return (
    <div className="flex items-start gap-3 px-4 py-3.5 border-b border-border/30">
      <Skeleton className="shrink-0 w-8 h-8 rounded-full mt-0.5" />
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <Skeleton className="h-4 w-48 rounded" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-16 rounded" />
          <Skeleton className="h-4 w-12 rounded" />
          <Skeleton className="h-3 w-20 rounded" />
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-3 mt-1">
        <Skeleton className="h-3.5 w-10 rounded" />
        <Skeleton className="h-3.5 w-10 rounded" />
      </div>
    </div>
  );
}

export function DatasetCard({ dataset }: { dataset: Dataset }) {
  const taskColor = TASK_COLORS[dataset.task] ?? TASK_COLORS["Other"];
  const size = formatBytes(dataset.sizeBytes);

  return (
    <Link href={`/datasets/${dataset.id}`}>
      <div className="group flex items-start gap-3 px-4 py-3.5 border-b border-border/30 hover:bg-white/[0.03] transition-colors cursor-pointer">
        <div className="shrink-0 w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mt-0.5">
          <Database className="w-3.5 h-3.5 text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-semibold text-foreground group-hover:text-blue-400 transition-colors truncate max-w-[280px]">
              <span className="text-muted-foreground font-normal">{dataset.ownerUsername}/</span>{dataset.name}
            </span>
            {dataset.ipfsCid && <OnChainBadge cid={dataset.ipfsCid} compact />}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded border font-medium ${taskColor}`}>
              {dataset.task}
            </span>
            {dataset.format && (
              <span className="text-[11px] px-1.5 py-0.5 rounded border border-border/40 text-muted-foreground bg-muted/30">
                {dataset.format}
              </span>
            )}
            {size && <span className="text-[11px] text-muted-foreground/60">{size}</span>}
            {dataset.rowCount ? <span className="text-[11px] text-muted-foreground/60">{formatNumber(dataset.rowCount)} rows</span> : null}
            <span className="text-[11px] text-muted-foreground/50">· Updated {timeAgo(dataset.updatedAt)}</span>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-3 text-xs text-muted-foreground/70 mt-1">
          <span className="flex items-center gap-1">
            <Download className="w-3 h-3" />{formatNumber(dataset.downloadCount)}
          </span>
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3" />{formatNumber(dataset.starCount)}
          </span>
        </div>
      </div>
    </Link>
  );
}
