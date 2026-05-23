import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, Menu, X, Upload, Database, ChevronDown, LayoutDashboard, Brain, Building2, Loader2, Cpu, FileText, MessageSquare, Bot, Compass } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { useGlobalSearch, getGlobalSearchQueryKey } from "@pullbase/api-client";
import type { SearchResultItem } from "@pullbase/api-client";

const AGENT_ITEMS = [
  {
    slug: "autobuilder",
    label: "AutoBuilder",
    description: "Build models from a prompt",
    icon: Cpu,
    color: "text-primary",
  },
  {
    slug: "repoagent",
    label: "RepoAgent",
    description: "Generate model cards automatically",
    icon: FileText,
    color: "text-blue-400",
  },
  {
    slug: "askagent",
    label: "AskAgent",
    description: "Ask anything about any model",
    icon: MessageSquare,
    color: "text-violet-400",
  },
] as const;

function resultHref(item: SearchResultItem): string {
  if (item.type === "model") return `/models/${item.id}`;
  if (item.type === "dataset") return `/datasets/${item.id}`;
  return `/organizations/${item.id}`;
}

function ResultIcon({ type }: { type: SearchResultItem["type"] }) {
  if (type === "model") return <Brain className="w-3.5 h-3.5 text-primary shrink-0" />;
  if (type === "dataset") return <Database className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
  return <Building2 className="w-3.5 h-3.5 text-violet-400 shrink-0" />;
}

function SearchTypeahead({
  value,
  onChange,
  onSubmit,
  onNavigate,
  testId,
  placeholder = "Search models, datasets…",
  autoFocus = false,
}: {
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  onNavigate: () => void;
  testId: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const [debounced, setDebounced] = useState(value);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), 250);
    return () => clearTimeout(t);
  }, [value]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const enabled = debounced.trim().length >= 2;
  const params = { q: debounced.trim(), limit: 5 };
  const { data, isLoading } = useGlobalSearch(params, {
    query: { enabled, queryKey: getGlobalSearchQueryKey(params) },
  });

  const items: SearchResultItem[] = enabled && data
    ? [...(data.models ?? []), ...(data.datasets ?? []), ...(data.organizations ?? [])].slice(0, 8)
    : [];
  const showDropdown = open && enabled;

  function handleSelect() {
    setOpen(false);
    onNavigate();
  }

  return (
    <div ref={wrapRef} className="relative w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setOpen(false);
          onSubmit();
        }}
      >
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
        <input
          type="search"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder={placeholder}
          data-testid={testId}
          className="w-full rounded-md border border-border/60 bg-muted/40 pl-8 pr-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/60"
        />
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full mt-1.5 rounded-md border border-border/60 bg-background shadow-lg overflow-hidden z-50 max-h-96 overflow-y-auto">
          {isLoading && (
            <div className="flex items-center gap-2 px-3 py-3 text-xs text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Searching…
            </div>
          )}

          {!isLoading && items.length === 0 && (
            <div className="px-3 py-3 text-xs text-muted-foreground">
              No results for "<strong>{debounced}</strong>"
            </div>
          )}

          {!isLoading && items.length > 0 && (
            <>
              {items.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={resultHref(item)}
                  onClick={handleSelect}
                  className="flex items-start gap-2.5 px-3 py-2 text-sm hover:bg-muted transition-colors border-b border-border/30 last:border-b-0"
                  data-testid={`search-result-${item.type}-${item.id}`}
                >
                  <div className="mt-0.5">
                    <ResultIcon type={item.type} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium truncate">{item.name}</span>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                        {item.type}
                      </span>
                    </div>
                    {item.description && (
                      <p className="text-xs text-muted-foreground line-clamp-1">{item.description}</p>
                    )}
                  </div>
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onSubmit();
                }}
                className="w-full text-left px-3 py-2 text-xs text-primary hover:bg-muted transition-colors border-t border-border/30"
                data-testid="search-see-all"
              >
                See all results for "{debounced}" →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [agentsOpen, setAgentsOpen] = useState(false);
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const publishRef = useRef<HTMLDivElement>(null);
  const agentsRef = useRef<HTMLDivElement>(null);
  const { isConnected } = useAccount();

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (publishRef.current && !publishRef.current.contains(e.target as Node)) {
        setPublishOpen(false);
      }
      if (agentsRef.current && !agentsRef.current.contains(e.target as Node)) {
        setAgentsOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function submitSearch() {
    const q = search.trim();
    if (!q) return;
    setLocation(`/search?q=${encodeURIComponent(q)}`);
    setSearch("");
    setMobileOpen(false);
  }

  function clearAfterNavigate() {
    setSearch("");
    setMobileOpen(false);
  }

  const navLinks = [
    { href: "/explore", label: "Explore", icon: Compass },
    { href: "/models", label: "Models", icon: null },
    { href: "/datasets", label: "Datasets", icon: null },
    { href: "/organizations", label: "Organizations", icon: null },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center gap-4 px-4 md:px-6">

        {/* Logo — always left */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0" data-testid="link-logo">
          <img src="/logo.png" alt="PullBase" className="h-7 w-auto" />
          <span className="font-bold text-sm tracking-widest text-primary hidden sm:block">PULLBASE</span>
        </Link>

        {/* Search — fills middle */}
        <div className="flex-1 hidden md:flex items-center min-w-0">
          <div className="relative w-full max-w-xs">
            <SearchTypeahead
              value={search}
              onChange={setSearch}
              onSubmit={submitSearch}
              onNavigate={clearAfterNavigate}
              testId="input-header-search"
            />
          </div>
        </div>

        {/* Right side: nav + publish + connect */}
        <div className="ml-auto flex items-center gap-2 shrink-0">

          {/* Nav links — right-aligned on desktop */}
          <nav className="hidden md:flex items-center gap-5 text-sm font-medium mr-2">

            {/* Agents dropdown */}
            <div ref={agentsRef} className="relative">
              <button
                onClick={() => setAgentsOpen((o) => !o)}
                className="flex items-center gap-1 transition-colors hover:text-foreground text-foreground/60"
                data-testid="button-agents-menu"
              >
                <Bot className="w-3.5 h-3.5" />
                Agents
                <ChevronDown className={`w-3 h-3 opacity-60 transition-transform ${agentsOpen ? "rotate-180" : ""}`} />
              </button>

              {agentsOpen && (
                <div className="absolute left-0 top-full mt-2 w-56 rounded-md border border-border/60 bg-background shadow-lg overflow-hidden z-50">
                  {AGENT_ITEMS.map((agent) => {
                    const Icon = agent.icon;
                    return (
                      <Link
                        key={agent.slug}
                        href={`/agents/${agent.slug}`}
                        onClick={() => setAgentsOpen(false)}
                        className="flex items-start gap-3 px-3 py-2.5 hover:bg-muted transition-colors border-b border-border/30 last:border-b-0"
                        data-testid={`link-agent-${agent.slug}`}
                      >
                        <div className="mt-0.5 w-7 h-7 rounded bg-muted flex items-center justify-center shrink-0">
                          <Icon className={`w-3.5 h-3.5 ${agent.color}`} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-medium text-foreground">{agent.label}</div>
                          <div className="text-xs text-muted-foreground leading-tight">{agent.description}</div>
                        </div>
                      </Link>
                    );
                  })}
                  <Link
                    href="/agents"
                    onClick={() => setAgentsOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-primary hover:bg-muted transition-colors border-t border-border/30"
                    data-testid="link-agents-all"
                  >
                    <Bot className="w-3 h-3" />
                    View all agents →
                  </Link>
                </div>
              )}
            </div>

            {navLinks.map((l) => {
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className="flex items-center gap-1 transition-colors hover:text-foreground text-foreground/60"
                  data-testid={`link-nav-${l.label.toLowerCase()}`}
                >
                  {Icon && <Icon className="w-3.5 h-3.5" />}
                  {l.label}
                </Link>
              );
            })}
          </nav>

          {/* Publish dropdown */}
          <div ref={publishRef} className="relative hidden md:block">
            <button
              onClick={() => setPublishOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-md bg-primary/10 border border-primary/30 px-3 py-1.5 text-xs font-medium text-primary hover:bg-primary/20 transition-colors"
              data-testid="button-publish-menu"
            >
              <Upload className="w-3.5 h-3.5" />
              Publish
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {publishOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-44 rounded-md border border-border/60 bg-background shadow-lg overflow-hidden z-50">
                <Link
                  href="/publish"
                  onClick={() => setPublishOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                  data-testid="link-publish"
                >
                  <Upload className="w-3.5 h-3.5 text-primary" />
                  Publish Model
                </Link>
                <Link
                  href="/publish-dataset"
                  onClick={() => setPublishOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
                  data-testid="link-publish-dataset"
                >
                  <Database className="w-3.5 h-3.5 text-primary" />
                  Publish Dataset
                </Link>
              </div>
            )}
          </div>

          {/* Dashboard link — only when connected */}
          {isConnected && (
            <Link
              href="/dashboard"
              className="hidden md:flex items-center gap-1.5 rounded-md border border-border/60 bg-muted/40 px-3 py-1.5 text-xs font-medium text-foreground/80 hover:text-foreground hover:bg-muted transition-colors"
              data-testid="link-dashboard"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Dashboard
            </Link>
          )}

          {/* Connect wallet — desktop only */}
          <div className="hidden md:block">
            <ConnectButton
              label="Connect Wallet"
              accountStatus="avatar"
              chainStatus="none"
              showBalance={false}
            />
          </div>

          {/* Hamburger — mobile */}
          <button
            className="md:hidden p-1.5 text-foreground/70 hover:text-foreground"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle menu"
            data-testid="button-mobile-menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border/40 bg-background px-4 pb-4 pt-3 flex flex-col gap-3">
          <SearchTypeahead
            value={search}
            onChange={setSearch}
            onSubmit={submitSearch}
            onNavigate={clearAfterNavigate}
            testId="input-mobile-search"
          />
          <nav className="flex flex-col gap-1">
            {/* Agent shortcuts in mobile */}
            <div className="px-2 py-1.5">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-semibold mb-1 px-0.5">Agents</div>
              <div className="flex flex-col gap-0.5">
                {AGENT_ITEMS.map((agent) => {
                  const Icon = agent.icon;
                  return (
                    <Link
                      key={agent.slug}
                      href={`/agents/${agent.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2.5 rounded px-2 py-2 text-sm font-medium text-foreground/70 hover:bg-muted hover:text-foreground transition-colors"
                      data-testid={`link-mobile-agent-${agent.slug}`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${agent.color}`} />
                      {agent.label}
                    </Link>
                  );
                })}
                <Link
                  href="/agents"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded px-2 py-1.5 text-xs text-primary hover:bg-muted transition-colors"
                >
                  <Bot className="w-3 h-3" /> All agents
                </Link>
              </div>
            </div>

            <div className="border-t border-border/30 mt-1 pt-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded px-2 py-2 text-sm font-medium text-foreground/70 hover:bg-muted hover:text-foreground transition-colors"
                  data-testid={`link-mobile-${l.label.toLowerCase()}`}
                >
                  {l.icon && <l.icon className="w-3.5 h-3.5" />}
                  {l.label}
                </Link>
              ))}
            </div>

            <div className="border-t border-border/30 mt-1 pt-1">
              <Link
                href="/publish"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded px-2 py-2 text-sm font-medium text-primary hover:bg-muted transition-colors"
              >
                <Upload className="w-3.5 h-3.5" /> Publish Model
              </Link>
              <Link
                href="/publish-dataset"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded px-2 py-2 text-sm font-medium text-primary hover:bg-muted transition-colors"
              >
                <Database className="w-3.5 h-3.5" /> Publish Dataset
              </Link>
              {isConnected && (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded px-2 py-2 text-sm font-medium text-foreground/80 hover:bg-muted transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" /> Dashboard
                </Link>
              )}
            </div>
          </nav>
          <div className="pt-1">
            <ConnectButton
              label="Connect Wallet"
              accountStatus="full"
              chainStatus="none"
              showBalance={false}
            />
          </div>
        </div>
      )}
    </header>
  );
}
