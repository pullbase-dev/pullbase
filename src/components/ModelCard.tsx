import { Link } from "wouter";
import { Download, Star, Cpu } from "lucide-react";
import { OnChainBadge } from "./OnChainBadge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Model } from "@pullbase/api-client";

function formatNum(n?: number | null) {
  if (!n) return "0";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

function timeAgo(date: string | Date) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(date).toLocaleDateString();
}

const TASK_COLORS: Record<string, string> = {
  "text-generation": "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  "text-classification": "bg-blue-500/20 text-blue-300 border-blue-500/30",
  "image-classification": "bg-green-500/20 text-green-300 border-green-500/30",
  "object-detection": "bg-orange-500/20 text-orange-300 border-orange-500/30",
  "translation": "bg-purple-500/20 text-purple-300 border-purple-500/30",
  "summarization": "bg-pink-500/20 text-pink-300 border-pink-500/30",
  "question-answering": "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
  "embedding": "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  "other": "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
};

export function ModelCardSkeleton() {
  return (
    <div className="flex items-start gap-3 px-4 py-3.5 border-b border-border/30">
      <Skeleton className="shrink-0 w-8 h-8 rounded-full mt-0.5" />
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <Skeleton className="h-4 w-48 rounded" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-4 w-20 rounded" />
          <Skeleton className="h-4 w-14 rounded" />
          <Skeleton className="h-3 w-24 rounded" />
        </div>
      </div>
      <div className="shrink-0 flex items-center gap-3 mt-1">
        <Skeleton className="h-3.5 w-10 rounded" />
        <Skeleton className="h-3.5 w-10 rounded" />
      </div>
    </div>
  );
}

export function ModelCard({ model }: { model: Model }) {
  const taskColor = TASK_COLORS[model.task] ?? TASK_COLORS["other"];

  return (
    <Link href={`/models/${model.id}`}>
      <div className="group flex items-start gap-3 px-4 py-3.5 border-b border-border/30 hover:bg-white/[0.03] transition-colors cursor-pointer">
        <div className="shrink-0 w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-sm mt-0.5">
          <Cpu className="w-3.5 h-3.5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate max-w-[280px]">
              <span className="text-muted-foreground font-normal">{model.ownerUsername}/</span>{model.name}
            </span>
            {model.ipfsCid && <OnChainBadge cid={model.ipfsCid} compact />}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded border font-medium ${taskColor}`}>
              {model.task}
            </span>
            {model.framework && (
              <span className="text-[11px] px-1.5 py-0.5 rounded border border-border/40 text-muted-foreground bg-muted/30">
                {model.framework}
              </span>
            )}
            {model.license && (
              <span className="text-[11px] text-muted-foreground/60">{model.license}</span>
            )}
            <span className="text-[11px] text-muted-foreground/50">· Updated {timeAgo(model.updatedAt)}</span>
          </div>
        </div>
        <div className="shrink-0 flex items-center gap-3 text-xs text-muted-foreground/70 mt-1">
          <span className="flex items-center gap-1">
            <Download className="w-3 h-3" />{formatNum(model.downloadCount)}
          </span>
          <span className="flex items-center gap-1">
            <Star className="w-3 h-3" />{formatNum(model.starCount)}
          </span>
        </div>
      </div>
    </Link>
  );
}
