import { Link } from "wouter";
import { GitFork, Globe, Shield, Zap, Github, ArrowRight } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen">

      {/* Hero */}
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/40 bg-card/40 mb-6">
            <Globe className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">About PullBase</span>
          </div>
          <h1 className="text-5xl font-black tracking-tight mb-5 leading-[1.1]">
            AI knowledge should be<br />
            <span className="text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, hsl(240 90% 72%), hsl(200 95% 65%))" }}>
              free and forever.
            </span>
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            PullBase is a community-driven, decentralized hub for AI models and datasets.
            No central authority. No gatekeepers. No data that disappears overnight.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-20">
          <div>
            <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We believe the best AI tools should be built in the open. Every researcher, developer,
              and student on Earth should be able to access, build on, and contribute to the world's
              AI knowledge — without permission, without paywalls, and without fear of content being removed.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              PullBase is the infrastructure layer for open AI. A community hub where models and datasets
              live permanently on IPFS, discovered and shared freely with everyone.
            </p>
          </div>
          <div className="space-y-4">
            {[
              { icon: <GitFork className="w-5 h-5 text-primary" />, t: "Open Source, Always", b: "PullBase itself is open source under the MIT license. Fork it, host it, improve it." },
              { icon: <Globe className="w-5 h-5 text-primary" />, t: "Decentralized Storage", b: "Every model is pinned to IPFS. No single server can take your work offline." },
              { icon: <Shield className="w-5 h-5 text-primary" />, t: "Verifiable Ownership", b: "Prove authorship with an on-chain ERC-721 token on Base — no trust required." },
              { icon: <Zap className="w-5 h-5 text-primary" />, t: "Free Forever", b: "Publishing, discovering, and downloading models is free. Always." },
            ].map(({ icon, t, b }) => (
              <div key={t} className="flex gap-4">
                <div className="shrink-0 w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">{icon}</div>
                <div>
                  <h3 className="font-semibold text-sm mb-0.5">{t}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{b}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Origin */}
        <div className="rounded-2xl border border-border/40 bg-card/30 p-8 mb-16">
          <h2 className="text-2xl font-bold mb-4">How it started</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            PullBase started with a simple observation: the most important AI models in the world are hosted on
            servers owned by a handful of companies. A policy change, a business pivot, or a government order
            could make years of research inaccessible overnight.
          </p>
          <p className="text-muted-foreground leading-relaxed mb-4">
            We wanted to build something different — a platform where the community owns the content, where
            every file is content-addressed and permanent, and where authorship is cryptographically verifiable
            without asking anyone for permission.
          </p>
          <p className="text-muted-foreground leading-relaxed">
            The result is PullBase: a decentralized model hub built on IPFS and Base L2, with a clean API,
            a wallet-native identity system, and no central point of control.
          </p>
        </div>

        {/* Stack */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-4">The stack</h2>
          {/* Tech stack architecture diagram */}
          <div className="rounded-2xl border border-border/40 bg-card/20 px-4 pt-4 pb-2 mb-6 overflow-x-auto">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">Architecture Layers</p>
            <svg viewBox="0 0 700 206" className="w-full h-auto block min-w-[380px]" aria-label="PullBase tech stack layers">
              <defs>
                <marker id="arr-about" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                  <polygon points="0 0, 8 3.5, 0 7" fill="#4f63ff" opacity="0.75" />
                </marker>
              </defs>
              {/* Layer 1 — Frontend */}
              <rect x="10" y="8" width="680" height="50" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
              <text x="350" y="26" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace" fontWeight="700" letterSpacing="2">FRONTEND</text>
              <text x="350" y="46" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace">React + Vite · wagmi · RainbowKit · Orval (codegen)</text>
              {/* Arrow down */}
              <line x1="350" y1="58" x2="350" y2="78" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.5" markerEnd="url(#arr-about)" />
              {/* Layer 2 — API */}
              <rect x="10" y="82" width="680" height="50" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
              <text x="350" y="100" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace" fontWeight="700" letterSpacing="2">API</text>
              <text x="350" y="120" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace">Express 5 · OpenAPI · Drizzle ORM · Zod</text>
              {/* Branch to 3 data stores */}
              <line x1="350" y1="132" x2="350" y2="148" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="118" y1="148" x2="582" y2="148" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="118" y1="148" x2="118" y2="162" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-about)" />
              <line x1="350" y1="148" x2="350" y2="162" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-about)" />
              <line x1="582" y1="148" x2="582" y2="162" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-about)" />
              {/* Layer 3a — PostgreSQL */}
              <rect x="10" y="165" width="216" height="36" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
              <text x="118" y="178" textAnchor="middle" dominantBaseline="middle" fill="#94a3b8" fontSize="10" fontFamily="ui-monospace,monospace">DATABASE</text>
              <text x="118" y="194" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="11" fontFamily="ui-monospace,monospace" fontWeight="600">PostgreSQL + Drizzle</text>
              {/* Layer 3b — IPFS */}
              <rect x="242" y="165" width="216" height="36" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
              <text x="350" y="178" textAnchor="middle" dominantBaseline="middle" fill="#94a3b8" fontSize="10" fontFamily="ui-monospace,monospace">STORAGE</text>
              <text x="350" y="194" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="11" fontFamily="ui-monospace,monospace" fontWeight="600">Pinata / IPFS</text>
              {/* Layer 3c — Base */}
              <rect x="474" y="165" width="216" height="36" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
              <text x="582" y="178" textAnchor="middle" dominantBaseline="middle" fill="#94a3b8" fontSize="10" fontFamily="ui-monospace,monospace">CHAIN</text>
              <text x="582" y="194" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="11" fontFamily="ui-monospace,monospace" fontWeight="600">Base L2 · ERC-721</text>
            </svg>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { name: "React + Vite", role: "Frontend" },
              { name: "Express 5", role: "API server" },
              { name: "PostgreSQL + Drizzle", role: "Database" },
              { name: "IPFS (Pinata)", role: "Storage" },
              { name: "wagmi + RainbowKit", role: "Wallet identity" },
              { name: "Base L2", role: "On-chain ownership" },
              { name: "OpenAPI + Orval", role: "Type-safe client" },
              { name: "Drizzle ORM", role: "Schema management" },
            ].map(({ name, role }) => (
              <div key={name} className="rounded-xl border border-border/40 bg-card/30 p-4">
                <p className="font-mono text-xs text-primary font-semibold mb-1">{name}</p>
                <p className="text-xs text-muted-foreground">{role}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
          <h2 className="text-2xl font-bold mb-3">Join the community</h2>
          <p className="text-muted-foreground mb-6">
            PullBase is built by the community, for the community. Publish a model, contribute code, or just star something you find useful.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/publish">
              <button className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-black text-sm font-semibold hover:opacity-90 transition-all">
                Publish a Model <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <a
              href="https://github.com/pullbase-dev"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-border/60 bg-card/40 text-sm font-medium hover:bg-muted/50 transition-all"
            >
              <Github className="w-4 h-4" /> View on GitHub
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
