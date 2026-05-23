import { useState } from "react";
import { useListOrganizations, getListOrganizationsQueryKey } from "@pullbase/api-client";
import { OrganizationCard } from "@/components/OrganizationCard";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, X } from "lucide-react";

const SORTS = [
  { value: "newest",       label: "Most Recent" },
  { value: "alphabetical", label: "A–Z" },
] as const;

type SortValue = typeof SORTS[number]["value"];

export default function OrganizationsList() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortValue>("newest");

  const queryParams = {
    search: search || undefined,
    sort,
  };

  const { data, isLoading } = useListOrganizations(queryParams, {
    query: { queryKey: getListOrganizationsQueryKey(queryParams) },
  });

  return (
    <div className="min-h-[calc(100vh-56px)]">

      {/* Sticky top bar — matches Models/Datasets */}
      <div className="sticky top-14 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border/30 px-6 py-3 flex items-center gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="Filter by name"
            className="h-8 text-sm bg-muted/30 border-border/40 pl-8 pr-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-testid="input-org-search"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Sort buttons */}
        <div className="flex items-center gap-1 ml-auto overflow-x-auto scrollbar-none">
          <span className="text-xs text-muted-foreground mr-2 shrink-0 hidden sm:block">Sort:</span>
          {SORTS.map((s) => (
            <button
              key={s.value}
              onClick={() => setSort(s.value)}
              className={`text-xs px-2.5 py-1.5 rounded transition-colors shrink-0 ${
                sort === s.value
                  ? "bg-white/[0.08] text-foreground font-medium"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/[0.04]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Count row */}
      <div className="px-6 py-3 flex items-center justify-between border-b border-border/20">
        <div className="text-sm text-muted-foreground">
          {isLoading ? (
            <Skeleton className="h-4 w-32 inline-block" />
          ) : (
            <span>
              Organizations{" "}
              <span className="font-semibold text-foreground">
                {(data?.total ?? 0).toLocaleString()}
              </span>
            </span>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="px-6 py-6">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array(6).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-44 w-full rounded-xl" />
            ))}
          </div>
        ) : !data?.items || data.items.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            <p className="text-lg mb-2">No organizations found</p>
            {search && (
              <p className="text-sm">
                Try a different name or{" "}
                <button onClick={() => setSearch("")} className="text-primary hover:underline">
                  clear search
                </button>
              </p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {data.items.map((org) => (
              <OrganizationCard key={org.id} org={org} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
