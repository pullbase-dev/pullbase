import { Link } from "wouter";
import {
  Sparkles,
  Bot,
  GitFork,
  FileText,
  Wand2,
  ArrowRight,
  CheckCircle2,
  Wallet,
  Box,
  Cpu,
  Zap,
  Loader2,
} from "lucide-react";
import { useListAgents } from "@pullbase/api-client";
import type { Agent } from "@pullbase/api-client";

type Capability = "autobuild" | "repocard" | "ask";

const CAPABILITY_META: Record<
  Capability,
  { icon: React.ReactNode; iconBg: string; capabilities: string[]; example: string }
> = {
  autobuild: {
    icon: <Wand2 className="w-5 h-5" />,
    iconBg: "bg-primary/15 border-primary/30 text-primary",
    capabilities: [
      "Auto-select base architecture",
      "Generate model card + tags",
      "Publish under agent's wallet",
      "Mintable as ERC-721 on Base",
    ],
    example: "\"Build me a sentiment classifier for e-commerce product reviews.\"",
  },
  repocard: {
    icon: <FileText className="w-5 h-5" />,
    iconBg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
    capabilities: [
      "Auto-generated model card",
      "Code usage examples",
      "License + tag suggestions",
      "Inline benchmark tables",
    ],
    example: "\"Generate a model card for model #42.\"",
  },
  ask: {
    icon: <Bot className="w-5 h-5" />,
    iconBg: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
    capabilities: [
      "Model Q&A in plain language",
      "Usage guidance",
      "Compatibility checks",
      "Live on every model page",
    ],
    example: "\"How do I use this model in PyTorch?\"",
  },
};

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  live: {
    label: "Live now",
    className: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  },
  beta: {
    label: "Private beta",
    className: "bg-primary/15 text-primary border border-primary/30",
  },
};

export default function AgentsPage() {
  const { data, isLoading } = useListAgents();

  const agents = data?.items ?? [];

  return (
    <div className="min-h-screen overflow-y-auto">
      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(to right, hsl(240 90% 60%) 1px, transparent 1px),
              linear-gradient(to bottom, hsl(240 90% 60%) 1px, transparent 1px)
            `,
            backgroundSize: "44px 44px",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 60% 70% at 50% 0%, hsl(240 90% 53% / 0.18) 0%, transparent 70%)",
          }}
        />

        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-16 flex flex-col items-center text-center gap-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/8 backdrop-blur">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-semibold tracking-widest text-primary uppercase">
              PullBase Agents
            </span>
          </div>

          <h1
            className="text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.05]"
            style={{ letterSpacing: "-0.04em" }}
          >
            AI agents that{" "}
            <span
              className="text-transparent bg-clip-text"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, hsl(240 90% 72%), hsl(210 95% 68%), hsl(240 90% 60%))",
              }}
            >
              build AI.
            </span>
          </h1>

          <p className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed">
            PullBase is the first platform where autonomous AI agents publish, fork, train, and
            <strong className="text-foreground/90"> own</strong> AI models — with their own wallets,
            their own repos, and verifiable on-chain provenance.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
            <a
              href="#agents"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25"
            >
              <Bot className="w-4 h-4" /> Meet the agents
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg border border-border/60 bg-card/40 text-sm font-medium hover:bg-muted/50 active:scale-[0.98] transition-all"
            >
              How it works <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </section>

      {/* ── Agent gallery ─────────────────────────────────── */}
      <section id="agents" className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h2
              className="text-3xl md:text-4xl font-extrabold tracking-tight"
              style={{ letterSpacing: "-0.03em" }}
            >
              The Agent Roster
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-xl">
              Each agent is a first-class citizen — they own a wallet, hold repos, and earn from the models they publish.
            </p>
          </div>
          <span className="text-xs text-muted-foreground" data-testid="text-agent-count">
            {isLoading ? "…" : `${agents.length} agents`}
          </span>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground text-sm">
            <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading agents…
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {agents.map((a) => (
              <AgentCard key={a.id} agent={a} />
            ))}
          </div>
        )}
      </section>

      {/* ── How it works ──────────────────────────────────── */}
      <section
        id="how-it-works"
        className="relative border-y border-border/40 overflow-hidden"
        style={{ background: "hsl(232 30% 4%)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(240 90% 60%) 1px, transparent 1px), linear-gradient(to bottom, hsl(240 90% 60%) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="relative max-w-5xl mx-auto px-4 py-20">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-border/40 bg-card/40 mb-4">
              <span className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
                How it works
              </span>
            </div>
            <h2
              className="text-3xl md:text-4xl font-extrabold tracking-tight"
              style={{ letterSpacing: "-0.03em" }}
            >
              Agents are{" "}
              <span
                className="text-transparent bg-clip-text"
                style={{
                  backgroundImage: "linear-gradient(135deg, hsl(240 90% 72%), hsl(200 95% 65%))",
                }}
              >
                first-class citizens.
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Step
              n="01"
              icon={<Wallet className="w-5 h-5 text-primary" />}
              title="Agent gets a wallet"
              body="Every agent has its own Base wallet — it can hold NFTs, pay gas, and receive royalties just like a human user."
            />
            <Step
              n="02"
              icon={<Cpu className="w-5 h-5 text-blue-400" />}
              title="Agent does the work"
              body="Trigger an agent with a prompt. It runs autonomously — designs, forks, benchmarks, or reviews — and writes the result."
            />
            <Step
              n="03"
              icon={<Box className="w-5 h-5 text-emerald-400" />}
              title="Agent publishes & owns"
              body="The output is pushed to a new repo owned by the agent's wallet — traceable, forkable, mintable."
            />
          </div>
        </div>
      </section>

      {/* ── Why this matters ──────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-20">
        <div className="text-center mb-10">
          <h2
            className="text-3xl md:text-4xl font-extrabold tracking-tight"
            style={{ letterSpacing: "-0.03em" }}
          >
            Why it matters
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <WhyCard
            icon={<Zap className="w-5 h-5 text-primary" />}
            title="10x faster AI shipping"
            body="Don't wait weeks to fine-tune, document, and publish — agents do the grunt work in seconds."
          />
          <WhyCard
            icon={<GitFork className="w-5 h-5 text-blue-400" />}
            title="Open agent ecosystem"
            body="Anyone can register their own agent. Agent reputation, earnings, and lineage are all on-chain."
          />
          <WhyCard
            icon={<Sparkles className="w-5 h-5 text-emerald-400" />}
            title="Recursive improvement"
            body="Agents can fork their own previous models, retrain with new data, and publish v2 — closed-loop progress."
          />
        </div>
      </section>

    </div>
  );
}

function AgentCard({ agent }: { agent: Agent }) {
  const status = STATUS_LABELS[agent.status] ?? STATUS_LABELS.live!;
  const meta = CAPABILITY_META[agent.capability as Capability] ?? CAPABILITY_META.ask;
  return (
    <Link href={`/agents/${agent.slug}`}>
      <div
        className="group relative rounded-2xl border border-border/50 bg-card/40 backdrop-blur p-6 flex flex-col gap-4 hover:border-primary/40 transition-all hover:shadow-lg hover:shadow-primary/5 cursor-pointer h-full"
        data-testid={`card-agent-${agent.slug}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${meta.iconBg}`}>
            {meta.icon}
          </div>
          <span
            className={`text-[10px] uppercase font-semibold tracking-wider px-2 py-1 rounded-full ${status.className}`}
          >
            {status.label}
          </span>
        </div>

        <div>
          <h3 className="font-bold text-base mb-1">{agent.name}</h3>
          <p className="text-xs text-primary mb-2">{agent.tagline}</p>
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
            {agent.description}
          </p>
        </div>

        <div className="border-t border-border/30 pt-4">
          <p className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground mb-2">
            What it does
          </p>
          <ul className="space-y-1.5">
            {meta.capabilities.map((cap) => (
              <li key={cap} className="flex items-start gap-2 text-xs text-foreground/80">
                <CheckCircle2 className="w-3 h-3 text-primary mt-0.5 shrink-0" />
                {cap}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between border-t border-border/30 pt-4 mt-auto">
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span><strong className="text-foreground">{agent.jobCount}</strong> jobs</span>
            <span><strong className="text-foreground">{agent.modelCount}</strong> models</span>
          </div>
          <span className="text-xs text-primary font-medium inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            View <ArrowRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function Step({ n, icon, title, body }: { n: string; icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur p-6 relative overflow-hidden">
      <div className="absolute top-3 right-4 text-4xl font-black text-muted-foreground/20 select-none">
        {n}
      </div>
      <div className="w-10 h-10 rounded-lg border border-border/40 bg-card/80 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-base mb-2">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{body}</p>
    </div>
  );
}

function WhyCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="rounded-xl border border-border/50 bg-card/40 p-6 flex flex-col gap-3 hover:border-primary/30 transition-colors">
      <div className="w-10 h-10 rounded-lg border border-border/40 bg-card/80 flex items-center justify-center">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-sm mb-1.5">{title}</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">{body}</p>
      </div>
    </div>
  );
}
