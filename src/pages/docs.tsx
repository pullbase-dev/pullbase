import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { BookOpen, ChevronRight, ExternalLink, Hash, Layers, Upload, Search, GitFork, Terminal } from "lucide-react";

const SECTIONS = [
  { id: "introduction",  label: "Introduction" },
  { id: "quickstart",    label: "Quick Start" },
  { id: "cli",           label: "CLI" },
  { id: "api-reference", label: "API Reference" },
  { id: "howto",         label: "How-to Guide" },
  { id: "agent-guide",   label: "AI Agent Guide" },
  { id: "ipfs",          label: "IPFS & Storage" },
];

function scrollTo(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-16 scroll-mt-28">
      <h2 className="text-2xl font-bold tracking-tight mb-6 pb-3 border-b border-border/40">{title}</h2>
      {children}
    </section>
  );
}

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="bg-background border border-border/40 rounded-lg p-4 font-mono text-xs text-muted-foreground overflow-x-auto mb-4 leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

function Endpoint({ method, path, desc }: { method: string; path: string; desc: string }) {
  const colors: Record<string, string> = {
    GET:    "bg-blue-500/15 text-blue-400 border-blue-500/30",
    POST:   "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    PATCH:  "bg-amber-500/15 text-amber-400 border-amber-500/30",
    DELETE: "bg-red-500/15 text-red-400 border-red-500/30",
  };
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-card/30 p-4 mb-3">
      <span className={`shrink-0 px-2 py-0.5 rounded text-[10px] font-bold border font-mono mt-0.5 ${colors[method]}`}>{method}</span>
      <div>
        <code className="text-sm font-mono text-foreground">{path}</code>
        <p className="text-xs text-muted-foreground mt-1">{desc}</p>
      </div>
    </div>
  );
}

export default function Docs() {
  const [active, setActive] = useState("introduction");
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: "-20% 0px -70% 0px", threshold: 0 }
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observerRef.current?.observe(el);
    });
    return () => observerRef.current?.disconnect();
  }, []);

  return (
    <div className="min-h-screen">
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">Documentation</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">PullBase Docs</h1>
          <p className="text-muted-foreground max-w-2xl">
            Everything you need to publish, discover, and integrate AI models on the decentralized PullBase network.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12 flex gap-10">
        {/* Sidebar */}
        <aside className="hidden lg:block w-52 shrink-0">
          <nav className="sticky top-24 flex flex-col gap-1">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => { scrollTo(s.id); setActive(s.id); }}
                className={`text-sm px-3 py-2 rounded-lg transition-colors flex items-center gap-2 text-left w-full cursor-pointer ${
                  active === s.id
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-card/60"
                }`}
              >
                <ChevronRight className="w-3 h-3 opacity-50 shrink-0" />
                {s.label}
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <article className="flex-1 min-w-0 max-w-none">

          {/* ── Introduction ── */}
          <Section id="introduction" title="Introduction">
            <p className="text-muted-foreground leading-relaxed mb-6 text-sm">
              PullBase is a decentralized, open-source AI model and dataset hub. Every model and dataset is pinned to
              IPFS — content-addressed, permanent, and censorship-resistant. Ownership is optionally anchored to Base L2
              via an ERC-721 token minted from the <code className="font-mono text-xs bg-card/60 px-1 py-0.5 rounded">ModelRegistry</code> smart contract.
            </p>

            {/* Architecture diagram */}
            <div className="rounded-2xl border border-border/40 bg-card/20 px-4 pt-4 pb-2 mb-8 overflow-x-auto">
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">System Architecture</p>
              <svg viewBox="0 0 700 234" className="w-full h-auto block min-w-[380px]" aria-label="PullBase system architecture">
                <defs>
                  <marker id="arr-docs" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                    <polygon points="0 0, 8 3.5, 0 7" fill="#4f63ff" opacity="0.75" />
                  </marker>
                </defs>
                {/* Browser + Wallet */}
                <rect x="260" y="8" width="180" height="48" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
                <text x="350" y="28" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Browser + Wallet</text>
                <text x="350" y="46" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">wagmi · RainbowKit</text>
                {/* Arrow down to API */}
                <line x1="350" y1="56" x2="350" y2="92" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.5" markerEnd="url(#arr-docs)" />
                {/* PullBase API */}
                <rect x="250" y="96" width="200" height="48" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
                <text x="350" y="116" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">PullBase API</text>
                <text x="350" y="134" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">Express 5 · OpenAPI · Drizzle</text>
                {/* Branch lines */}
                <line x1="350" y1="144" x2="350" y2="158" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" />
                <line x1="125" y1="158" x2="575" y2="158" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" />
                <line x1="125" y1="158" x2="125" y2="177" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-docs)" />
                <line x1="350" y1="158" x2="350" y2="177" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-docs)" />
                <line x1="575" y1="158" x2="575" y2="177" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-docs)" />
                {/* PostgreSQL */}
                <rect x="22" y="180" width="206" height="48" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
                <text x="125" y="200" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">PostgreSQL</text>
                <text x="125" y="218" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">metadata · search · users</text>
                {/* Pinata / IPFS */}
                <rect x="247" y="180" width="206" height="48" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
                <text x="350" y="200" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Pinata / IPFS</text>
                <text x="350" y="218" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">content · permanent storage</text>
                {/* Base L2 */}
                <rect x="472" y="180" width="206" height="48" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
                <text x="575" y="200" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Base L2</text>
                <text x="575" y="218" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">ERC-721 · ownership</text>
              </svg>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              {[
                { icon: <Layers className="w-5 h-5 text-primary" />, t: "Permanent Storage",  b: "Models live on IPFS — no central server can remove them." },
                { icon: <GitFork className="w-5 h-5 text-primary" />, t: "Open Collaboration", b: "Fork, star, and build on any model published on PullBase." },
                { icon: <Upload  className="w-5 h-5 text-primary" />, t: "On-Chain Ownership",  b: "Mint an ERC-721 token on Base to prove authorship on-chain." },
              ].map(({ icon, t, b }) => (
                <div key={t} className="rounded-xl border border-border/40 bg-card/30 p-5">
                  <div className="mb-3">{icon}</div>
                  <h3 className="font-semibold text-sm mb-1">{t}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{b}</p>
                </div>
              ))}
            </div>
          </Section>

          {/* ── Quick Start ── */}
          <Section id="quickstart" title="Quick Start">
            <p className="text-muted-foreground text-sm mb-6">
              PullBase works from your browser (just connect a wallet) and from the command line via the official
              <code className="mx-1 px-1.5 py-0.5 rounded bg-muted/40 text-primary font-mono text-xs">@pullbase/cli</code>
              package — see <a href="#cli" className="text-primary hover:underline">CLI</a> below.
            </p>

            <h3 className="font-semibold mb-2 text-sm">1. Connect your wallet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Click <strong className="text-foreground">Connect Wallet</strong> in the header. PullBase uses your wallet address
              as your identity — no email, no password.
            </p>

            <h3 className="font-semibold mb-2 text-sm">2. Publish a model</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Go to <Link href="/publish" className="text-primary hover:underline">/publish</Link> and follow the 3-step flow:
              fill in metadata, upload weights (optional, ≤200 MB), pin to IPFS, and — if you want on-chain ownership —
              mint an ERC-721 token on Base. Datasets work the same way at{" "}
              <Link href="/publish-dataset" className="text-primary hover:underline">/publish-dataset</Link>.
            </p>

            <h3 className="font-semibold mb-2 text-sm">3. Discover &amp; pull</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Browse <Link href="/models" className="text-primary hover:underline">/models</Link> or use global search.
              Every model page shows its IPFS CID — fetch the content from any IPFS gateway, no PullBase auth required:
            </p>
            <CodeBlock>{`curl -L https://ipfs.io/ipfs/<CID> -o model-metadata.json`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">4. Let an agent do the work</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Don't want to design a model yourself? Visit{" "}
              <Link href="/agents" className="text-primary hover:underline">/agents</Link> and give{" "}
              <strong className="text-foreground">AutoBuilder</strong> a prompt — it designs the model spec, writes the
              README, picks tags &amp; license, and publishes the model under <em>your</em> connected wallet. You stay the
              owner; the agent just does the busywork.
            </p>
          </Section>

          {/* ── CLI ── */}
          <Section id="cli" title="CLI">
            <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
              <Terminal className="w-3.5 h-3.5" />
              <code className="font-mono bg-card/60 px-1.5 py-0.5 rounded">@pullbase/cli</code>
              <span>· official command-line interface · MIT</span>
            </div>

            <p className="text-muted-foreground text-sm mb-4 leading-relaxed">
              The CLI talks to the same REST API as the web app — same data, same wallet-as-identity model.
              Install it globally, or run a single command with <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">npx</code> with no install.
            </p>

            <h3 className="font-semibold mb-2 text-sm">Install</h3>
            <CodeBlock>{`# global install
npm install -g @pullbase/cli

# or one-shot, no install
npx @pullbase/cli --help`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">Configure</h3>
            <p className="text-muted-foreground text-sm mb-3">
              Tell the CLI which wallet to publish under. This is saved to{" "}
              <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">~/.pullbase/config.json</code>.
            </p>
            <CodeBlock>{`pullbase config set-wallet 0xYourEthereumAddress
pullbase config show`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">Commands</h3>
            <div className="rounded-xl border border-border/40 bg-card/30 overflow-hidden mb-4">
              {[
                { c: "pullbase search <query>",          d: "Search the model catalogue" },
                { c: "pullbase view <id>",               d: "Print a model's details + README" },
                { c: "pullbase publish <file.json>",     d: "Publish a new model owned by your wallet" },
                { c: "pullbase fork <id>",               d: "Fork an existing model under your wallet" },
                { c: "pullbase config set-wallet <0x..>", d: "Save your wallet address" },
                { c: "pullbase config set-api <url>",    d: "Override API URL (default: pullbase.net)" },
              ].map(({ c, d }) => (
                <div key={c} className="flex items-start justify-between gap-4 px-5 py-3 border-b border-border/30 last:border-0">
                  <code className="text-xs font-mono text-primary shrink-0">{c}</code>
                  <span className="text-xs text-muted-foreground text-right">{d}</span>
                </div>
              ))}
            </div>

            <h3 className="font-semibold mb-2 text-sm">Publish file format</h3>
            <CodeBlock>{`{
  "name": "tiny-sentiment-en",
  "description": "Small English sentiment classifier.",
  "task": "text-classification",
  "framework": "pytorch",
  "license": "apache-2.0",
  "parameterCount": "120M",
  "tags": ["nlp", "sentiment"],
  "readme": "# tiny-sentiment-en\\n\\nTrained on ...",
  "ipfsCid": "bafy...",
  "isOnChain": false
}`}</CodeBlock>
            <p className="text-muted-foreground text-sm mb-4">
              Required fields: <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">name</code>,{" "}
              <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">task</code>,{" "}
              <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">framework</code>,{" "}
              <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">license</code>. The CLI fills in{" "}
              <code className="font-mono text-xs px-1 py-0.5 rounded bg-card/60">ownerAddress</code> from your saved wallet.
            </p>

            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-muted-foreground leading-relaxed">
              <strong className="text-amber-400">Honest auth disclosure:</strong>{" "}
              PullBase identifies users by wallet address — there is no signature verification yet. The CLI sends
              your configured wallet in the request body, exactly like the web app. Don't store funds at an address
              you only use with the CLI.
            </div>
          </Section>

          {/* ── API Reference ── */}
          <Section id="api-reference" title="API Reference">
            <p className="text-muted-foreground text-sm mb-6">
              Base URL: <code className="font-mono text-xs bg-card/60 px-1.5 py-0.5 rounded">/api</code>
              {" "}· All responses are JSON · No auth required for read endpoints
            </p>

            <h3 className="font-semibold mb-3 flex items-center gap-2 text-sm">
              <Hash className="w-4 h-4 text-primary" /> Models
            </h3>
            <Endpoint method="GET"   path="GET    /api/models"              desc="List models — query params: search, task, framework, license, tag, sort, page, limit." />
            <Endpoint method="GET"   path="GET    /api/models/:id"          desc="Get full model detail including readme, tags, IPFS CID, and on-chain data." />
            <Endpoint method="POST"  path="POST   /api/models"              desc="Create a model record. Body: ownerAddress, name, slug, task, framework, license." />
            <Endpoint method="POST"  path="POST   /api/models/pin"          desc="Pin model metadata to IPFS via Pinata. Returns: { cid, metadataUrl }." />
            <Endpoint method="PATCH" path="PATCH  /api/models/:id/onchain"  desc="Save on-chain data after minting. Body: txHash, tokenId, ipfsCid, chainId." />
            <Endpoint method="POST"  path="POST   /api/models/:id/star"     desc="Toggle star. Body: { walletAddress }." />
            <Endpoint method="POST"  path="POST   /api/models/upload"       desc="Upload model file (multipart/form-data). Returns IPFS CID of the file." />

            <h3 className="font-semibold mb-3 mt-6 flex items-center gap-2 text-sm">
              <Hash className="w-4 h-4 text-primary" /> Datasets
            </h3>
            <Endpoint method="GET"   path="GET    /api/datasets"             desc="List datasets — query params: search, task, format, license, tag, sort." />
            <Endpoint method="GET"   path="GET    /api/datasets/:id"         desc="Get full dataset detail." />
            <Endpoint method="POST"  path="POST   /api/datasets"             desc="Create a dataset record." />
            <Endpoint method="POST"  path="POST   /api/datasets/pin"         desc="Pin dataset metadata to IPFS." />
            <Endpoint method="PATCH" path="PATCH  /api/datasets/:id/onchain" desc="Save on-chain data after minting." />
            <Endpoint method="POST"  path="POST   /api/datasets/:id/star"    desc="Toggle star on a dataset." />

            <h3 className="font-semibold mb-3 mt-6 flex items-center gap-2 text-sm">
              <Hash className="w-4 h-4 text-primary" /> Users &amp; Organizations
            </h3>
            <Endpoint method="GET"  path="GET    /api/users/:walletAddress"        desc="Get user profile by wallet address." />
            <Endpoint method="GET"  path="GET    /api/users/:walletAddress/models" desc="Get all models published by this user." />
            <Endpoint method="POST" path="POST   /api/users/upsert"                desc="Create or update user on wallet connect. Body: { walletAddress, username?, displayName? }." />
            <Endpoint method="GET"  path="GET    /api/organizations"               desc="List organizations. Query param: search." />
            <Endpoint method="GET"  path="GET    /api/organizations/:id"           desc="Get organization detail including members." />

            <h3 className="font-semibold mb-3 mt-6 flex items-center gap-2 text-sm">
              <Hash className="w-4 h-4 text-primary" /> Search &amp; Stats
            </h3>
            <Endpoint method="GET" path="GET    /api/search"         desc="Global search across models, datasets, and organizations. Query param: q." />
            <Endpoint method="GET" path="GET    /api/stats/platform" desc="Platform-wide counts: total models, datasets, downloads, users." />
            <Endpoint method="GET" path="GET    /api/stats/trending" desc="Trending models and datasets this week." />
            <Endpoint method="GET" path="GET    /api/tags"           desc="Most popular tags across the platform." />
          </Section>

          {/* ── How-to Guide ── */}
          <Section id="howto" title="How-to Guide">
            {[
              {
                n: "01", icon: <Upload  className="w-4 h-4" />, t: "Publish your first model",
                steps: [
                  "Connect your wallet using the button in the top-right — this is your identity on PullBase.",
                  "Click Publish in the navbar or navigate to /publish.",
                  "Step 1 — Metadata: enter name, task, framework, license, tags, and an optional README in Markdown.",
                  "Step 2 — IPFS Publish: optionally upload model weights, then click Publish to IPFS. Your metadata is pinned and a model record is created.",
                  "Step 3 — Mint (optional): click Mint Ownership Token to call ModelRegistry.mint() on Base Sepolia. Requires a small amount of ETH for gas.",
                  "Done — your model is publicly discoverable at /models.",
                ],
              },
              {
                n: "02", icon: <Search  className="w-4 h-4" />, t: "Discover and download models",
                steps: [
                  "Go to /models and use the search bar or filters (task, framework, license) to find what you need.",
                  "Click a model card to open the full detail page with README, IPFS CID, download count, and on-chain ownership panel.",
                  "Copy the IPFS CID shown on the page.",
                  "Download the model via any IPFS gateway: https://ipfs.io/ipfs/<CID>",
                  "Or fetch from a local IPFS node: ipfs get <CID>",
                ],
              },
              {
                n: "03", icon: <GitFork className="w-4 h-4" />, t: "Fork and contribute",
                steps: [
                  "Star a model to bookmark it and show appreciation to the author.",
                  "Publish your own version with a new name and a README crediting the original.",
                  "Add descriptive tags (e.g. llm, vision, onnx) to help the community discover your model.",
                  "Create or join an organization to publish models under a shared identity.",
                ],
              },
            ].map(({ n, icon, t, steps }) => (
              <div key={n} className="mb-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="font-mono text-xs text-primary font-bold">{n}</span>
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">{icon}</div>
                  <h3 className="font-semibold">{t}</h3>
                </div>
                <ol className="space-y-2.5 ml-10">
                  {steps.map((s, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex gap-3">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-card/60 border border-border/40 text-[11px] flex items-center justify-center font-bold">{i + 1}</span>
                      <span className="leading-relaxed">{s}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </Section>

          {/* ── AI Agent Guide ── */}
          <Section id="agent-guide" title="AI Agent Guide">
            <p className="text-muted-foreground text-sm leading-relaxed mb-6">
              PullBase exposes a REST API that AI agents and automated pipelines can use to discover, retrieve, and publish models programmatically. No authentication token is required for read operations.
            </p>

            <h3 className="font-semibold mb-2 text-sm">Discover models</h3>
            <CodeBlock>{`// List text-generation models sorted by downloads
const res = await fetch("/api/models?task=text-generation&sort=downloads&limit=10");
const { items } = await res.json();
// items: [{ id, name, ownerAddress, ipfsCid, downloadCount, task, ... }, ...]`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">Fetch a model and its IPFS content</h3>
            <CodeBlock>{`const model = await fetch("/api/models/42").then(r => r.json());
// model.ipfsCid → IPFS CID of the pinned metadata JSON
const metadata = await fetch(\`https://ipfs.io/ipfs/\${model.ipfsCid}\`).then(r => r.json());`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">Global search</h3>
            <CodeBlock>{`const results = await fetch("/api/search?q=llama+7b&limit=5").then(r => r.json());
// results.models[]  results.datasets[]  results.organizations[]`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">Publish a model from a pipeline</h3>
            <CodeBlock>{`// Step 1 — Pin metadata to IPFS
const pin = await fetch("/api/models/pin", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "pipeline-embed-v1",
    task: "embedding",
    framework: "ONNX",
    license: "MIT",
    ownerAddress: "0xYOUR_WALLET",
    readme: "## Pipeline Embed v1\\nGenerated by CI pipeline.",
  }),
}).then(r => r.json());
// pin.cid → e.g. "bafyrei..."

// Step 2 — Create the model record
const model = await fetch("/api/models", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: "pipeline-embed-v1",
    slug: "pipeline-embed-v1",
    task: "embedding",
    framework: "ONNX",
    license: "MIT",
    ownerAddress: "0xYOUR_WALLET",
    ipfsCid: pin.cid,
    isOnChain: false,
  }),
}).then(r => r.json());`}</CodeBlock>
          </Section>

          {/* ── IPFS & Storage ── */}
          <Section id="ipfs" title="IPFS & Storage">
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              All model metadata and (optionally) model weights are stored on IPFS via Pinata.
              Content is identified by a Content Identifier (CID) — a cryptographic hash of the content itself.
              The same content always produces the same CID, making it tamper-evident and permanently verifiable.
            </p>

            <div className="rounded-xl border border-border/40 bg-card/30 overflow-hidden mb-6">
              {[
                { k: "Storage provider",     v: "Pinata (IPFS pinning service)" },
                { k: "Public gateway",        v: "https://ipfs.io/ipfs/<CID>" },
                { k: "Cloudflare gateway",    v: "https://cloudflare-ipfs.com/ipfs/<CID>" },
                { k: "CID format",            v: "CIDv1 (base32 sha2-256)" },
                { k: "Metadata format",       v: "JSON pinned directly via Pinata API" },
                { k: "Max upload (UI)",       v: "200 MB per file" },
                { k: "Max upload (API)",      v: "Limited by Pinata account quota" },
              ].map(({ k, v }) => (
                <div key={k} className="flex items-start justify-between gap-4 px-5 py-3 border-b border-border/30 last:border-0">
                  <span className="text-xs text-muted-foreground shrink-0">{k}</span>
                  <span className="text-xs text-right font-mono">{v}</span>
                </div>
              ))}
            </div>

            <h3 className="font-semibold mb-2 text-sm">Retrieve any model directly from IPFS</h3>
            <CodeBlock>{`# Public gateway (no install needed)
curl https://ipfs.io/ipfs/<CID>

# Cloudflare gateway (faster in some regions)
curl https://cloudflare-ipfs.com/ipfs/<CID>

# Local IPFS node
ipfs get <CID>`}</CodeBlock>

            <h3 className="font-semibold mb-2 text-sm">Why content addressing matters</h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-2">
              Because data is addressed by its hash, you can verify integrity without trusting PullBase:
            </p>
            <CodeBlock>{`# Verify the file matches the CID you expect
ipfs add --only-hash my-model-weights.safetensors
# Output: bafyrei... (must match the CID shown on the model page)`}</CodeBlock>

            <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                <strong className="text-foreground">Note on permanence:</strong> Once content is pinned to IPFS, it is accessible from any IPFS node that holds it — not just PullBase.
                Even if PullBase's pin service were unavailable, any user who has downloaded the content can re-seed it on the network.
                On-chain CID bindings (via ModelRegistry) are permanently recorded on Base and cannot be deleted by anyone.
              </p>
            </div>
          </Section>

        </article>
      </div>
    </div>
  );
}
