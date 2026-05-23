import { useState } from "react";
import { useListDatasets, getListDatasetsQueryKey } from "@pullbase/api-client";
import { DatasetCard } from "@/components/DatasetCard";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from "lucide-react";
import { Link } from "wouter";

const TASKS = [
  { value: "NLP", label: "NLP" },
  { value: "Vision", label: "Vision" },
  { value: "Audio", label: "Audio" },
  { value: "Multimodal", label: "Multimodal" },
  { value: "Tabular", label: "Tabular" },
  { value: "Time-Series", label: "Time-Series" },
  { value: "Other", label: "Other" },
];

const FORMATS = [
  { value: "CSV", label: "CSV" },
  { value: "JSON", label: "JSON" },
  { value: "Parquet", label: "Parquet" },
  { value: "Arrow", label: "Arrow" },
  { value: "HDF5", label: "HDF5" },
  { value: "TFRecord", label: "TFRecord" },
  { value: "Other", label: "Other" },
];

const LICENSES = [
  { value: "MIT", label: "MIT" },
  { value: "Apache-2.0", label: "Apache 2.0" },
  { value: "CC-BY-4.0", label: "CC BY 4.0" },
  { value: "CC0-1.0", label: "CC0 (Public Domain)" },
  { value: "OpenRAIL", label: "OpenRAIL" },
  { value: "Proprietary", label: "Proprietary" },
];

const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Chinese", label: "Chinese" },
  { value: "Spanish", label: "Spanish" },
  { value: "French", label: "French" },
  { value: "German", label: "German" },
  { value: "Japanese", label: "Japanese" },
  { value: "Arabic", label: "Arabic" },
  { value: "Multilingual", label: "Multilingual" },
];

const SORTS = [
  { value: "downloads", label: "Trending" },
  { value: "newest", label: "Most Recent" },
  { value: "stars", label: "Most Liked" },
  { value: "updated", label: "Recently Updated" },
];

function SidebarSection({
  title,
  items,
  selected,
  onToggle,
  defaultOpen = true,
}: {
  title: string;
  items: { value: string; label: string }[];
  selected: string[];
  onToggle: (v: string) => void;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border/30 py-3">
      <button
        className="flex items-center justify-between w-full text-sm font-semibold text-foreground/80 hover:text-foreground mb-2 px-1"
        onClick={() => setOpen((o) => !o)}
      >
        {title}
        {open ? <ChevronUp className="w-3.5 h-3.5 opacity-50" /> : <ChevronDown className="w-3.5 h-3.5 opacity-50" />}
      </button>
      {open && (
        <div className="flex flex-col gap-0.5">
          {items.map((item) => {
            const active = selected.includes(item.value);
            return (
              <button
                key={item.value}
                onClick={() => onToggle(item.value)}
                className={`text-left text-sm px-2 py-1.5 rounded transition-colors w-full ${
                  active
                    ? "bg-blue-500/10 text-blue-300 font-medium"
                    : "text-foreground/60 hover:bg-white/[0.04] hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function toggle(arr: string[], val: string): string[] {
  return arr.includes(val) ? arr.filter((v) => v !== val) : [...arr, val];
}

export default function DatasetsList() {
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<string[]>([]);
  const [formats, setFormats] = useState<string[]>([]);
  const [licenses, setLicenses] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [sort, setSort] = useState("downloads");
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);

  const activeCount = tasks.length + formats.length + licenses.length + languages.length;

  const queryParams = {
    search: search || undefined,
    task: tasks[0] ?? undefined,
    format: formats[0] ?? undefined,
    license: licenses[0] ?? undefined,
    language: languages[0] ?? undefined,
    sort: sort as "downloads" | "stars" | "newest" | "updated",
  };

  const { data, isLoading } = useListDatasets(queryParams, {
    query: { queryKey: getListDatasetsQueryKey(queryParams) },
  });

  function clearAll() {
    setTasks([]); setFormats([]); setLicenses([]); setLanguages([]);
  }

  return (
    <div className="flex min-h-[calc(100vh-56px)] relative">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        shrink-0 border-r border-border/30 bg-background transition-all duration-200
        md:relative md:z-auto
        ${sidebarOpen
          ? "fixed inset-y-0 left-0 z-40 w-64 top-14 md:static"
          : "w-0 overflow-hidden"}
      `}>
        <div className="sticky top-14 h-[calc(100vh-56px)] overflow-y-auto px-3 py-4">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Filters</span>
            {activeCount > 0 && (
              <button onClick={clearAll} className="text-xs text-blue-400 hover:underline flex items-center gap-1">
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>
          <SidebarSection title="Tasks" items={TASKS} selected={tasks} onToggle={(v) => setTasks(toggle(tasks, v))} />
          <SidebarSection title="Formats" items={FORMATS} selected={formats} onToggle={(v) => setFormats(toggle(formats, v))} defaultOpen={false} />
          <SidebarSection title="Languages" items={LANGUAGES} selected={languages} onToggle={(v) => setLanguages(toggle(languages, v))} defaultOpen={false} />
          <SidebarSection title="Licenses" items={LICENSES} selected={licenses} onToggle={(v) => setLicenses(toggle(licenses, v))} defaultOpen={false} />
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0">
        {/* Top bar */}
        <div className="sticky top-14 z-10 bg-background/95 backdrop-blur border-b border-border/30 px-6 py-3 flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-1.5 rounded hover:bg-white/[0.05] text-muted-foreground hover:text-foreground transition-colors"
            title="Toggle filters"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <div className="relative flex-1 max-w-sm">
            <Input
              placeholder="Filter by name"
              className="h-8 text-sm bg-muted/30 border-border/40 pr-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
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

        {/* Active filter pills */}
        {activeCount > 0 && (
          <div className="px-6 pt-3 pb-1 flex flex-wrap gap-2">
            {[...tasks, ...formats, ...licenses, ...languages].map((v) => (
              <span key={v} className="inline-flex items-center gap-1 text-xs bg-blue-500/10 text-blue-300 border border-blue-500/20 rounded-full px-2.5 py-0.5">
                {v}
                <button onClick={() => {
                  setTasks(tasks.filter((x) => x !== v));
                  setFormats(formats.filter((x) => x !== v));
                  setLicenses(licenses.filter((x) => x !== v));
                  setLanguages(languages.filter((x) => x !== v));
                }}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Count */}
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {isLoading ? (
              <Skeleton className="h-4 w-24 inline-block" />
            ) : (
              <span>
                Datasets <span className="font-semibold text-foreground">{data?.total?.toLocaleString() ?? 0}</span>
              </span>
            )}
          </div>
          <Link href="/publish-dataset" className="text-xs text-blue-400 hover:underline">+ Publish Dataset</Link>
        </div>

        {/* Two-column list */}
        {isLoading ? (
          <div className="grid grid-cols-1 xl:grid-cols-2 border-t border-border/30">
            {Array(12).fill(0).map((_, i) => (
              <div key={i} className="px-4 py-4 border-b border-r border-border/20">
                <Skeleton className="h-4 w-2/3 mb-2" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {(!data?.items || data.items.length === 0) ? (
              <div className="text-center py-24 text-muted-foreground">
                <p className="text-lg mb-2">No datasets found</p>
                <p className="text-sm">Try adjusting your filters or <button onClick={clearAll} className="text-primary hover:underline">clear all</button></p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 border-t border-border/30">
                {data.items.map((dataset) => (
                  <DatasetCard key={dataset.id} dataset={dataset} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
