import { useState } from "react";
import { useListModels, getListModelsQueryKey, useAiRecommend } from "@pullbase/api-client";
import { ModelCard } from "@/components/ModelCard";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, ChevronUp, SlidersHorizontal, X, Sparkles, Loader2 } from "lucide-react";
import { Link } from "wouter";

const TASKS = [
  { value: "text-generation", label: "Text Generation" },
  { value: "text-classification", label: "Text Classification" },
  { value: "image-classification", label: "Image Classification" },
  { value: "object-detection", label: "Object Detection" },
  { value: "translation", label: "Translation" },
  { value: "summarization", label: "Summarization" },
  { value: "question-answering", label: "Question Answering" },
  { value: "embedding", label: "Embedding" },
  { value: "other", label: "Other" },
];

const FRAMEWORKS = [
  { value: "PyTorch", label: "PyTorch" },
  { value: "TensorFlow", label: "TensorFlow" },
  { value: "JAX", label: "JAX" },
  { value: "ONNX", label: "ONNX" },
  { value: "Transformers", label: "Transformers" },
  { value: "Diffusers", label: "Diffusers" },
  { value: "Keras", label: "Keras" },
  { value: "Other", label: "Other" },
];

const LICENSES = [
  { value: "MIT", label: "MIT" },
  { value: "Apache-2.0", label: "Apache 2.0" },
  { value: "CC-BY-4.0", label: "CC BY 4.0" },
  { value: "CC-BY-SA-4.0", label: "CC BY-SA 4.0" },
  { value: "OpenRAIL", label: "OpenRAIL" },
  { value: "GPL-3.0", label: "GPL 3.0" },
  { value: "Proprietary", label: "Proprietary" },
];

const LANGUAGES = [
  { value: "English", label: "English" },
  { value: "Chinese", label: "Chinese" },
  { value: "Spanish", label: "Spanish" },
  { value: "French", label: "French" },
  { value: "German", label: "German" },
  { value: "Japanese", label: "Japanese" },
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
                    ? "bg-primary/10 text-primary font-medium"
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

export default function ModelsList() {
  const [search, setSearch] = useState("");
  const [tasks, setTasks] = useState<string[]>([]);
  const [frameworks, setFrameworks] = useState<string[]>([]);
  const [licenses, setLicenses] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [sort, setSort] = useState("downloads");
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 768);
  const [aiQuery, setAiQuery] = useState("");
  const { mutateAsync: aiRecommend, isPending: isAiSearching, data: aiResult, reset: resetAi } = useAiRecommend();

  async function runAiSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    await aiRecommend({ data: { query: aiQuery.trim() } });
  }
  function clearAiSearch() {
    setAiQuery("");
    resetAi();
  }

  const activeCount = tasks.length + frameworks.length + licenses.length + languages.length;

  const queryParams = {
    search: search || undefined,
    task: tasks[0] ?? undefined,
    framework: frameworks[0] ?? undefined,
    license: licenses[0] ?? undefined,
    language: languages[0] ?? undefined,
    sort: sort as "downloads" | "stars" | "newest" | "updated",
  };

  const { data, isLoading } = useListModels(queryParams, {
    query: { queryKey: getListModelsQueryKey(queryParams) },
  });

  function clearAll() {
    setTasks([]); setFrameworks([]); setLicenses([]); setLanguages([]);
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
              <button onClick={clearAll} className="text-xs text-primary hover:underline flex items-center gap-1">
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>
          <SidebarSection title="Tasks" items={TASKS} selected={tasks} onToggle={(v) => setTasks(toggle(tasks, v))} />
          <SidebarSection title="Libraries" items={FRAMEWORKS} selected={frameworks} onToggle={(v) => setFrameworks(toggle(frameworks, v))} defaultOpen={false} />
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
          <form onSubmit={runAiSearch} className="relative flex-1 max-w-md hidden md:flex items-center gap-1.5">
            <div className="relative flex-1">
              <Sparkles className="w-3.5 h-3.5 text-primary absolute left-2.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Describe what you need… (AI search)"
                className="h-8 text-sm bg-primary/5 border-primary/30 pl-8 pr-8"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                disabled={isAiSearching}
              />
              {(aiQuery || aiResult) && (
                <button type="button" onClick={clearAiSearch} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <Button type="submit" size="sm" disabled={isAiSearching || !aiQuery.trim()} className="h-8">
              {isAiSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Ask"}
            </Button>
          </form>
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
            {[...tasks, ...frameworks, ...licenses, ...languages].map((v) => (
              <span key={v} className="inline-flex items-center gap-1 text-xs bg-primary/10 text-primary border border-primary/20 rounded-full px-2.5 py-0.5">
                {v}
                <button onClick={() => {
                  setTasks(tasks.filter((x) => x !== v));
                  setFrameworks(frameworks.filter((x) => x !== v));
                  setLicenses(licenses.filter((x) => x !== v));
                  setLanguages(languages.filter((x) => x !== v));
                }}>
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* AI search results */}
        {aiResult && (
          <div className="mx-6 mt-3 mb-1 rounded-lg border border-primary/30 bg-primary/5 p-3">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 text-primary mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-foreground mb-0.5">AI search results</div>
                <p className="text-xs text-muted-foreground">{aiResult.summary}</p>
              </div>
              <button onClick={clearAiSearch} className="text-xs text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Count */}
        <div className="px-6 py-3 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            {aiResult ? (
              <span>
                AI matches <span className="font-semibold text-foreground">{aiResult.items.length}</span>
              </span>
            ) : isLoading ? (
              <Skeleton className="h-4 w-24 inline-block" />
            ) : (
              <span>
                Models <span className="font-semibold text-foreground">{data?.total?.toLocaleString() ?? 0}</span>
              </span>
            )}
          </div>
          <Link href="/publish" className="text-xs text-primary hover:underline">+ Publish Model</Link>
        </div>

        {/* AI results list */}
        {aiResult ? (
          aiResult.items.length === 0 ? (
            <div className="text-center py-24 text-muted-foreground">
              <p className="text-lg mb-2">No matches</p>
              <p className="text-sm">Try a different query or <button onClick={clearAiSearch} className="text-primary hover:underline">clear AI search</button></p>
            </div>
          ) : (
            <div className="border-t border-border/30">
              {aiResult.items.map((item) => (
                <Link key={item.id} href={`/models/${item.id}`} className="block px-6 py-4 border-b border-border/20 hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm font-semibold text-foreground truncate">{item.name}</span>
                        {item.task && <span className="text-xs px-1.5 py-0.5 rounded bg-muted/40 text-muted-foreground">{item.task}</span>}
                      </div>
                      <p className="text-xs text-muted-foreground italic">"{item.reason}"</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono text-primary font-semibold">{Math.round(item.score * 100)}%</div>
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wide">match</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )
        ) : isLoading ? (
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
                <p className="text-lg mb-2">No models found</p>
                <p className="text-sm">Try adjusting your filters or <button onClick={clearAll} className="text-primary hover:underline">clear all</button></p>
              </div>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-2 border-t border-border/30">
                {data.items.map((model) => (
                  <ModelCard key={model.id} model={model} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
