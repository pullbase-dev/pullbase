import { useState, useMemo } from "react";
import { Link, useParams, useLocation } from "wouter";
import { useAccount } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import {
  Bot,
  Wand2,
  FileText,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Send,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
  Box,
  Activity,
  BookOpen,
  Play,
  History,
} from "lucide-react";
import {
  useGetAgent,
  useRunAgent,
  getGetAgentQueryKey,
} from "@pullbase/api-client";
import type { AgentDetail, AgentJob } from "@pullbase/api-client";

type Capability = "autobuild" | "repocard" | "ask";

const ICON_FOR: Record<string, React.ReactNode> = {
  autobuild: <Wand2 className="w-6 h-6" />,
  repocard: <FileText className="w-6 h-6" />,
  ask: <Bot className="w-6 h-6" />,
};

const BG_FOR: Record<string, string> = {
  autobuild: "bg-primary/15 border-primary/30 text-primary",
  repocard: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
  ask: "bg-cyan-500/15 border-cyan-500/30 text-cyan-400",
};

const PROMPT_PLACEHOLDER: Record<string, string> = {
  autobuild:
    "e.g. \"Design a small sentiment classifier for e-commerce product reviews. Make it lightweight (<200M params) and ready for mobile inference.\"",
  repocard: "e.g. \"Make sure to highlight that this works with the transformers library.\"",
  ask: "e.g. \"How do I run this model on a single GPU with 24GB VRAM?\"",
};

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  live: { label: "Live now", className: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30" },
  beta: { label: "Beta", className: "bg-primary/15 text-primary border border-primary/30" },
};

export default function AgentDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug ?? "";
  const { data: agent, isLoading, error } = useGetAgent(slug);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground text-sm">
        <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading agent…
      </div>
    );
  }
  if (error || !agent) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 text-center px-4">
        <AlertTriangle className="w-10 h-10 text-amber-400" />
        <h1 className="text-2xl font-bold">Agent not found</h1>
        <Link href="/agents" className="text-primary text-sm hover:underline">
          ← Back to all agents
        </Link>
      </div>
    );
  }

  return <AgentDetailInner agent={agent} />;
}

function AgentDetailInner({ agent }: { agent: AgentDetail }) {
  const cap = agent.capability as Capability;
  const status = STATUS_LABELS[agent.status] ?? STATUS_LABELS.live!;
  const isLive = agent.status === "live" || agent.status === "beta";

  return (
    <div className="min-h-screen overflow-y-auto">
      {/* ── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border/40">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, hsl(240 90% 60%) 1px, transparent 1px), linear-gradient(to bottom, hsl(240 90% 60%) 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 50% 60% at 50% 0%, hsl(240 90% 53% / 0.16) 0%, transparent 70%)",
          }}
        />

        <div className="relative max-w-5xl mx-auto px-4 pt-10 pb-12">
          <Link
            href="/agents"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground mb-6"
            data-testid="link-back-to-agents"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> All agents
          </Link>

          <div className="flex flex-col md:flex-row items-start gap-6">
            <div
              className={`w-20 h-20 rounded-2xl border flex items-center justify-center shrink-0 ${BG_FOR[cap] ?? BG_FOR.ask}`}
            >
              {ICON_FOR[cap] ?? <Bot className="w-6 h-6" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight" style={{ letterSpacing: "-0.03em" }}>
                  {agent.name}
                </h1>
                <span className={`text-[10px] uppercase font-semibold tracking-wider px-2 py-1 rounded-full ${status.className}`}>
                  {status.label}
                </span>
              </div>
              <p className="text-base text-primary mb-3">{agent.tagline}</p>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
                {agent.description}
              </p>

              <div className="flex flex-wrap gap-4 mt-6">
                <Stat icon={<Activity className="w-3.5 h-3.5" />} label="Jobs run" value={agent.jobCount} />
                <Stat icon={<Box className="w-3.5 h-3.5" />} label="Models built" value={agent.modelCount} />
                <Stat icon={<Sparkles className="w-3.5 h-3.5" />} label="Capability" value={cap} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Tabs: Run / Skill / Recent Jobs ─────────────── */}
      <AgentTabs agent={agent} isLive={isLive} cap={cap} />
    </div>
  );
}

function AgentTabs({ agent, isLive, cap }: { agent: AgentDetail; isLive: boolean; cap: Capability }) {
  const [tab, setTab] = useState<"run" | "skill" | "jobs">("run");
  const tabs: Array<{ id: typeof tab; label: string; icon: React.ReactNode; count?: number }> = [
    { id: "run", label: "Run", icon: <Play className="w-3.5 h-3.5" /> },
    { id: "skill", label: "Skill", icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: "jobs", label: "Recent jobs", icon: <History className="w-3.5 h-3.5" />, count: (agent.recentJobs ?? []).length },
  ];

  return (
    <section className="max-w-3xl mx-auto px-4 py-12">
      <div className="border-b border-border/40 mb-6 flex gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            data-testid={`tab-${t.id}`}
            className={`px-4 py-2.5 text-sm font-semibold flex items-center gap-2 border-b-2 transition-colors -mb-px ${
              tab === t.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t.icon}
            {t.label}
            {typeof t.count === "number" && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground">
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {tab === "run" && <RunAgentPanel agent={agent} isLive={isLive} cap={cap} />}
      {tab === "skill" && <SkillPanel agent={agent} />}
      {tab === "jobs" && <RecentJobsPanel jobs={agent.recentJobs ?? []} />}
    </section>
  );
}

function SkillPanel({ agent }: { agent: AgentDetail }) {
  const skill = agent.skillMd?.trim() || "_No skill documentation provided yet._";
  return (
    <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur p-6 md:p-8" data-testid="panel-skill">
      <div className="flex items-center gap-2 mb-1 text-xs text-muted-foreground uppercase tracking-wider font-semibold">
        <BookOpen className="w-3.5 h-3.5" /> skill.md
      </div>
      <p className="text-xs text-muted-foreground mb-6">
        What {agent.name} actually does, the PullBase features it uses, and its honest limitations.
      </p>
      <article className="prose prose-invert prose-sm max-w-none prose-headings:font-bold prose-h1:text-2xl prose-h2:text-lg prose-h2:mt-6 prose-h3:text-base prose-code:text-primary prose-code:bg-muted/40 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none prose-a:text-primary prose-strong:text-foreground prose-li:my-1">
        <ReactMarkdown>{skill}</ReactMarkdown>
      </article>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border/40 bg-card/40 px-3 py-2 flex items-center gap-2">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-xs text-muted-foreground">{label}:</span>
      <strong className="text-sm">{value}</strong>
    </div>
  );
}

function RunAgentPanel({
  agent,
  isLive,
  cap,
}: {
  agent: AgentDetail;
  isLive: boolean;
  cap: Capability;
}) {
  const { address, isConnected } = useAccount();
  const [prompt, setPrompt] = useState("");
  const [targetModelId, setTargetModelId] = useState("");
  const [resultJob, setResultJob] = useState<AgentJob | null>(null);
  const queryClient = useQueryClient();

  const needsTarget = cap === "repocard" || cap === "ask";

  const runMutation = useRunAgent({
    mutation: {
      onSuccess: (job) => {
        setResultJob(job);
        setPrompt("");
        setTargetModelId("");
        queryClient.invalidateQueries({ queryKey: getGetAgentQueryKey(agent.slug) });
      },
    },
  });

  function handleRun(e: React.FormEvent) {
    e.preventDefault();
    if (!isConnected || !address) return;
    if (!prompt.trim()) return;
    if (needsTarget && !targetModelId.trim()) return;
    runMutation.mutate({
      slug: agent.slug,
      data: {
        requesterAddress: address,
        prompt: prompt.trim(),
        targetModelId: needsTarget ? Number(targetModelId) : null,
      },
    });
  }

  return (
    <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Send className="w-4 h-4 text-primary" /> Run this agent
        </h2>
      </div>

      {!isLive ? (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-300/90">
          <div className="flex items-center gap-2 font-semibold mb-1">
            <Clock className="w-4 h-4" /> Not available
          </div>
          <p className="text-xs text-amber-200/70 leading-relaxed">
            {agent.name} is not currently accepting jobs.
          </p>
        </div>
      ) : !isConnected ? (
        <div className="rounded-lg border border-border/50 bg-muted/30 p-4 text-sm">
          <p className="text-muted-foreground">Connect your wallet to run this agent.</p>
        </div>
      ) : (
        <form onSubmit={handleRun} className="space-y-3">
          {needsTarget && (
            <div>
              <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                Target model ID
              </label>
              <input
                type="number"
                required
                value={targetModelId}
                onChange={(e) => setTargetModelId(e.target.value)}
                placeholder="e.g. 1"
                data-testid="input-target-model-id"
                className="w-full rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Numeric ID of the model this agent should operate on. Find it on any{" "}
                <Link href="/models" className="text-primary hover:underline">model page</Link>.
              </p>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-muted-foreground mb-1.5 block">
              Prompt
            </label>
            <textarea
              required
              minLength={4}
              maxLength={2000}
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={PROMPT_PLACEHOLDER[cap] ?? "What should this agent do?"}
              data-testid="input-agent-prompt"
              className="w-full rounded-lg border border-border/60 bg-card/60 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y"
            />
            <div className="flex justify-between mt-1">
              <span className="text-[11px] text-muted-foreground">{prompt.length} / 2000</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={runMutation.isPending}
            data-testid="button-run-agent"
            className="w-full inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 active:scale-[0.98] transition-all shadow-lg shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {runMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Running… (can take 10-30s)
              </>
            ) : (
              <>
                <Send className="w-4 h-4" /> Run {agent.name}
              </>
            )}
          </button>
        </form>
      )}

      {resultJob && <JobResult job={resultJob} />}
    </div>
  );
}

function JobResult({ job }: { job: AgentJob }) {
  const ok = job.status === "done";
  return (
    <div
      className={`mt-5 rounded-lg border p-4 ${ok ? "border-emerald-500/30 bg-emerald-500/5" : "border-rose-500/30 bg-rose-500/5"}`}
      data-testid={`result-job-${job.id}`}
    >
      <div className="flex items-center gap-2 mb-3">
        {ok ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
        ) : (
          <XCircle className="w-4 h-4 text-rose-400" />
        )}
        <span className="text-sm font-semibold">
          {ok ? "Job complete" : "Job failed"}
        </span>
        <span className="text-[10px] text-muted-foreground ml-auto font-mono">#{job.id}</span>
      </div>

      {job.resultModelId && job.resultModelSlug && (
        <Link
          href={`/models/${job.resultModelId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline mb-3"
          data-testid="link-result-model"
        >
          <Box className="w-3.5 h-3.5" />
          {job.resultModelName ?? job.resultModelSlug} <ArrowRight className="w-3 h-3" />
        </Link>
      )}

      {job.output && (
        <pre className="text-xs whitespace-pre-wrap font-mono bg-background/40 border border-border/40 rounded p-3 max-h-96 overflow-auto leading-relaxed">
          {job.output}
        </pre>
      )}
      {job.errorMessage && (
        <p className="text-xs text-rose-300/90 leading-relaxed">{job.errorMessage}</p>
      )}
    </div>
  );
}

function RecentJobsPanel({ jobs }: { jobs: AgentJob[] }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card/40 backdrop-blur p-6">
      <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
        <Activity className="w-4 h-4 text-primary" /> Recent jobs
      </h2>

      {jobs.length === 0 ? (
        <div className="text-sm text-muted-foreground text-center py-8">
          No jobs yet — be the first to run this agent.
        </div>
      ) : (
        <div className="space-y-2">
          {jobs.map((j) => (
            <JobRow key={j.id} job={j} />
          ))}
        </div>
      )}
    </div>
  );
}

function JobRow({ job }: { job: AgentJob }) {
  const Icon = useMemo(() => {
    if (job.status === "done") return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />;
    if (job.status === "failed") return <XCircle className="w-3.5 h-3.5 text-rose-400" />;
    return <Clock className="w-3.5 h-3.5 text-muted-foreground" />;
  }, [job.status]);

  return (
    <div className="rounded-lg border border-border/40 bg-card/30 p-3 text-xs flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{Icon}</div>
      <div className="flex-1 min-w-0">
        <p className="line-clamp-2 leading-snug text-foreground/80">{job.prompt}</p>
        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground font-mono">
          <span>#{job.id}</span>
          <span>by {job.requesterAddress.slice(0, 8)}…</span>
          {job.resultModelId && job.resultModelSlug && (
            <Link
              href={`/models/${job.resultModelId}`}
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              → {job.resultModelName ?? job.resultModelSlug}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

