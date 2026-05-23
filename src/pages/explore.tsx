import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import {
  useListModels,
  useListDatasets,
  useGetPlatformStats,
  getListModelsQueryKey,
  getListDatasetsQueryKey,
  getGetPlatformStatsQueryKey,
} from "@pullbase/api-client";
import type { Model, Dataset } from "@pullbase/api-client";
import { Brain, Database, Download, Star, RefreshCw, ArrowRight, Box } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const REFETCH_MS = 12_000;

function timeAgo(date: Date | string): string {
  const diff = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (diff < 5)   return "just now";
  if (diff < 60)  return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

type FeedItem =
  | { kind: "model";   data: Model;   at: Date }
  | { kind: "dataset"; data: Dataset; at: Date };

function ModelFeedCard({ item }: { item: Extract<FeedItem, { kind: "model" }> }) {
  const m = item.data;
  return (
    <Link href={`/models/${m.id}`} className="group block">
      <div className="flex items-start gap-4 px-5 py-4 rounded-xl border border-border/40 bg-card/40 hover:bg-card/70 hover:border-border/70 transition-all">
        <div className="mt-0.5 w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
          <Brain className="w-4 h-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm group-hover:text-primary transition-colors truncate">
              {m.orgName ? `${m.orgName}/` : ""}{m.name}
            </span>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/20 text-primary shrink-0">
              model
            </Badge>
            {m.task && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                {m.task}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
            <span>by <span className="text-foreground/70">{m.ownerUsername}</span></span>
            <span className="flex items-center gap-1">
              <Download className="w-3 h-3" />{(m.downloadCount ?? 0).toLocaleString()}
            </span>
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3" />{(m.starCount ?? 0).toLocaleString()}
            </span>
            <span className="ml-auto shrink-0 text-[11px]">{timeAgo(item.at)}</span>
          </div>
          {m.tags && m.tags.length > 0 && (
            <div className="flex gap-1 flex-wrap mt-1.5">
              {m.tags.slice(0, 4).map((t) => (
                <span key={t} className="text-[10px] bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </Link>
  );
}

function DatasetFeedCard({ item }: { item: Extract<FeedItem, { kind: "dataset" }> }) {
  const d = item.data;
  return (
    <Link href={`/datasets/${d.id}`} className="group block">
      <div className="flex items-start gap-4 px-5 py-4 rounded-xl border border-border/40 bg-card/40 hover:bg-card/70 hover:border-border/70 transition-all">
        <div className="mt-0.5 w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
          <Database className="w-4 h-4 text-blue-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm group-hover:text-blue-400 transition-colors truncate">
              {d.name}
            </span>
            <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/20 text-blue-400 shrink-0">
              dataset
            </Badge>
            {d.task && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 shrink-0">
                {d.task}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-4 mt-1.5 text-xs text-muted-foreground">
            <span>by <span className="text-foreground/70">{d.ownerAddress?.slice(0, 8)}…</span></span>
            <span className="flex items-center gap-1">
              <Download className="w-3 h-3" />{(d.downloadCount ?? 0).toLocaleString()}
            </span>
            <span className="ml-auto shrink-0 text-[11px]">{timeAgo(item.at)}</span>
          </div>
          {d.description && (
            <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{d.description}</p>
          )}
        </div>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </Link>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number | undefined; icon: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 rounded-xl border border-border/40 bg-card/30">
      <div className="w-8 h-8 rounded-lg bg-muted/60 flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div>
        <div className="text-xl font-bold font-mono tracking-tight">
          {value === undefined ? <Skeleton className="h-6 w-12 inline-block" /> : value.toLocaleString()}
        </div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

export default function Explore() {
  const [tick, setTick] = useState(0);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [newItems, setNewItems] = useState<Set<string>>(new Set());
  const firstLoad = useRef(true);

  const modelsParams = { sort: "newest" as const, limit: 20 };
  const datasetsParams = { sort: "newest" as const, limit: 20 };

  const { data: modelsData, isLoading: modelsLoading, dataUpdatedAt } = useListModels(modelsParams, {
    query: { queryKey: getListModelsQueryKey(modelsParams), refetchInterval: REFETCH_MS },
  });
  const { data: datasetsData, isLoading: datasetsLoading } = useListDatasets(datasetsParams, {
    query: { queryKey: getListDatasetsQueryKey(datasetsParams), refetchInterval: REFETCH_MS },
  });
  const { data: stats } = useGetPlatformStats({
    query: { queryKey: getGetPlatformStatsQueryKey(), refetchInterval: REFETCH_MS },
  });

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 10_000);
    return () => clearInterval(interval);
  }, []);

  const feed: FeedItem[] = [
    ...(modelsData?.items?.map((m) => ({ kind: "model" as const, data: m, at: new Date(m.createdAt) })) ?? []),
    ...(datasetsData?.items?.map((d) => ({ kind: "dataset" as const, data: d, at: new Date(d.createdAt) })) ?? []),
  ].sort((a, b) => b.at.getTime() - a.at.getTime()).slice(0, 40);

  useEffect(() => {
    if (!feed.length) return;
    const ids = new Set(feed.map((f) => `${f.kind}-${f.data.id}`));
    if (firstLoad.current) {
      setSeenIds(ids);
      firstLoad.current = false;
      return;
    }
    const fresh = new Set<string>();
    for (const id of ids) {
      if (!seenIds.has(id)) fresh.add(id);
    }
    if (fresh.size > 0) {
      setNewItems(fresh);
      setSeenIds(ids);
      setTimeout(() => setNewItems(new Set()), 4000);
    }
  }, [modelsData, datasetsData]);

  const isLoading = modelsLoading && datasetsLoading;

  return (
    <div className="min-h-[calc(100vh-56px)]">
      {/* Sticky top bar */}
      <div className="sticky top-14 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border/30 px-6 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary" />
          </span>
          <span className="text-sm font-semibold text-primary">Live</span>
        </div>
        <span className="text-xs text-muted-foreground">Auto-refreshes every 12s</span>
        <div className="ml-auto flex items-center gap-1.5 text-xs text-muted-foreground">
          <RefreshCw className="w-3 h-3" />
          {dataUpdatedAt ? `Updated ${timeAgo(new Date(dataUpdatedAt))}` : "Loading…"}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
          <StatCard label="Total Models"   value={stats?.totalModels}    icon={<Brain     className="w-4 h-4 text-primary"    />} />
          <StatCard label="Total Datasets" value={stats?.totalDatasets}  icon={<Database  className="w-4 h-4 text-blue-400"  />} />
          <StatCard label="Total Downloads" value={stats?.totalDownloads} icon={<Download  className="w-4 h-4 text-violet-400" />} />
        </div>

        {/* Feed heading */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            Recent uploads
          </h2>
          <span className="text-xs text-muted-foreground">
            {feed.length > 0 ? `${feed.length} items` : ""}
          </span>
        </div>

        {/* Feed */}
        {isLoading ? (
          <div className="space-y-3">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : feed.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            <Box className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p className="text-lg mb-1">No uploads yet</p>
            <p className="text-sm">
              Be the first —{" "}
              <Link href="/publish" className="text-primary hover:underline">publish a model</Link>
              {" "}or{" "}
              <Link href="/publish-dataset" className="text-primary hover:underline">dataset</Link>
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {feed.map((item) => {
              const id = `${item.kind}-${item.data.id}`;
              const isNew = newItems.has(id);
              return (
                <div
                  key={id}
                  className={`transition-all duration-500 ${isNew ? "ring-1 ring-primary/40 rounded-xl" : ""}`}
                >
                  {isNew && (
                    <div className="text-[10px] text-primary font-semibold uppercase tracking-widest px-1 mb-1 flex items-center gap-1">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary" />
                      </span>
                      New
                    </div>
                  )}
                  {item.kind === "model"
                    ? <ModelFeedCard item={item as Extract<FeedItem, { kind: "model" }>} />
                    : <DatasetFeedCard item={item as Extract<FeedItem, { kind: "dataset" }>} />
                  }
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
