import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { useGlobalSearch, getGlobalSearchQueryKey } from "@pullbase/api-client";
import type { Model, Dataset, SearchResultItem } from "@pullbase/api-client";
import { ModelCard } from "@/components/ModelCard";
import { DatasetCard } from "@/components/DatasetCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Brain, Database, Building2 } from "lucide-react";

function useSearchQuery(): string {
  const [location] = useLocation();
  void location;
  const params = new URLSearchParams(window.location.search);
  return params.get("q") ?? "";
}

function toModel(item: SearchResultItem): Model {
  return {
    id: item.id,
    name: item.name,
    description: item.description ?? null,
    ownerAddress: item.ownerAddress ?? "",
    ownerUsername: item.ownerUsername ?? "",
    task: item.task ?? "other",
    framework: "",
    license: "",
    downloadCount: 0,
    starCount: 0,
    isOnChain: item.isOnChain ?? false,
    ipfsCid: null,
    txHash: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function toDataset(item: SearchResultItem): Dataset {
  return {
    id: item.id,
    name: item.name,
    description: item.description ?? null,
    ownerAddress: item.ownerAddress ?? "",
    ownerUsername: item.ownerUsername ?? "",
    task: item.task ?? "Other",
    format: "",
    license: "",
    downloadCount: 0,
    starCount: 0,
    isOnChain: item.isOnChain ?? false,
    ipfsCid: null,
    txHash: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export default function SearchPage() {
  const initialQ = useSearchQuery();
  const [q, setQ] = useState(initialQ);
  const [debouncedQ, setDebouncedQ] = useState(initialQ);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q), 300);
    return () => clearTimeout(t);
  }, [q]);

  const enabled = debouncedQ.length >= 2;
  const params = { q: debouncedQ, limit: 15 };

  const { data, isLoading } = useGlobalSearch(params, {
    query: { enabled, queryKey: getGlobalSearchQueryKey(params) },
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) setLocation(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  const models = data?.models ?? [];
  const datasets = data?.datasets ?? [];
  const organizations = data?.organizations ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="container py-10 px-4 mx-auto max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Search</h1>
        <p className="text-muted-foreground">Find models, datasets, and organizations.</p>
      </div>

      <form onSubmit={handleSubmit} className="relative mb-8">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          autoFocus
          placeholder="Search models, datasets, orgs…"
          className="pl-9 h-11 text-base"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </form>

      {!enabled && (
        <div className="text-center py-20 text-muted-foreground">
          <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
          <p>Type at least 2 characters to search.</p>
        </div>
      )}

      {enabled && isLoading && (
        <div className="space-y-3">
          {Array(6).fill(0).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      )}

      {data && total === 0 && (
        <div className="text-center py-20 text-muted-foreground">
          <p>No results found for "<strong>{debouncedQ}</strong>"</p>
        </div>
      )}

      {data && total > 0 && (
        <div className="space-y-6">

          {models.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Brain className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Models</h2>
                <Badge variant="outline" className="text-xs">{models.length}</Badge>
              </div>
              <div className="rounded-lg border border-border/40 overflow-hidden divide-y divide-border/30">
                {models.map((item) => (
                  <ModelCard key={item.id} model={toModel(item)} />
                ))}
              </div>
            </div>
          )}

          {datasets.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Database className="w-4 h-4 text-blue-400" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Datasets</h2>
                <Badge variant="outline" className="text-xs">{datasets.length}</Badge>
              </div>
              <div className="rounded-lg border border-border/40 overflow-hidden divide-y divide-border/30">
                {datasets.map((item) => (
                  <DatasetCard key={item.id} dataset={toDataset(item)} />
                ))}
              </div>
            </div>
          )}

          {organizations.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Building2 className="w-4 h-4 text-violet-400" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Organizations</h2>
                <Badge variant="outline" className="text-xs">{organizations.length}</Badge>
              </div>
              <div className="space-y-2">
                {organizations.map((item) => (
                  <Link key={item.id} href={`/organizations/${item.id}`}>
                    <div className="flex items-start justify-between p-4 rounded-lg border border-border/40 hover:border-border/80 bg-card/40 hover:bg-card/60 transition-all cursor-pointer">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="shrink-0 w-8 h-8 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                          <Building2 className="w-3.5 h-3.5 text-violet-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{item.name}</p>
                          {item.description && (
                            <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-muted-foreground text-center pt-2">
            {total} result{total !== 1 ? "s" : ""} for "{debouncedQ}"
          </p>
        </div>
      )}
    </div>
  );
}
