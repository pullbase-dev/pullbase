import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useAccount } from "wagmi";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetModel, getGetModelQueryKey,
  useListModelVersions, getListModelVersionsQueryKey, useCreateModelVersion,
  useListDiscussions, getListDiscussionsQueryKey, useCreateDiscussion,
  useGetDiscussion, getGetDiscussionQueryKey, useAddDiscussionComment,
  useListPullRequests, getListPullRequestsQueryKey, useCreatePullRequest,
  useGetPullRequest, getGetPullRequestQueryKey,
  useAddPullRequestComment, useMergePullRequest, useClosePullRequest,
  useForkModel, useListModelForks, getListModelForksQueryKey,
} from "@pullbase/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { StarButton } from "@/components/StarButton";
import { AskAboutModel } from "@/components/AskAboutModel";
import { Download, Calendar, Layers, FileCode2, ExternalLink, Link2, Wallet, Shield, Hash, GitCommitHorizontal, GitFork, MessageSquare, GitPullRequest, GitBranch, Plus, Check, X, Github } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";

const CHAIN_NAMES: Record<number, string> = { 8453: "Base", 84532: "Base Sepolia" };
const BASESCAN_TX: Record<number, string> = { 8453: "https://basescan.org/tx/", 84532: "https://sepolia.basescan.org/tx/" };
const BASESCAN_TOKEN: Record<number, string> = { 8453: "https://basescan.org/token/", 84532: "https://sepolia.basescan.org/token/" };
const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS as string | undefined;

function timeAgo(d: string): string {
  const ms = Date.now() - new Date(d).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const days = Math.floor(h / 24); if (days < 30) return `${days}d ago`;
  return new Date(d).toLocaleDateString();
}

export default function ModelDetail() {
  const { id } = useParams<{ id: string }>();
  const modelId = parseInt(id, 10);
  const { address } = useAccount();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("readme");

  const { data: model, isLoading } = useGetModel(modelId, {
    query: { enabled: !isNaN(modelId), queryKey: getGetModelQueryKey(modelId) }
  });

  const forkMutation = useForkModel({
    mutation: {
      onSuccess: (newModel) => {
        toast.success(`Forked as ${newModel.ownerUsername}/${newModel.name}`);
        setLocation(`/models/${newModel.id}`);
      },
      onError: (e: any) => toast.error(e?.message ?? "Fork failed"),
    },
  });

  if (isLoading) {
    return (
      <div className="container py-10 px-4 mx-auto max-w-7xl">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <Skeleton className="h-6 w-1/3 mb-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!model) {
    return (
      <div className="container py-20 px-4 text-center mx-auto max-w-7xl">
        <h1 className="text-2xl font-bold mb-2">Model not found</h1>
        <p className="text-muted-foreground mb-6">The model you are looking for does not exist or has been removed.</p>
        <Button asChild><Link href="/models">Back to Models</Link></Button>
      </div>
    );
  }

  const isOwner = address && model.ownerAddress.toLowerCase() === address.toLowerCase();
  const chainName = model.chainId ? (CHAIN_NAMES[model.chainId] ?? `Chain ${model.chainId}`) : null;
  const basescanTx = model.txHash && model.chainId ? `${BASESCAN_TX[model.chainId] ?? "https://sepolia.basescan.org/tx/"}${model.txHash}` : null;
  const basescanToken = model.tokenId != null && model.chainId && CONTRACT_ADDRESS
    ? `${BASESCAN_TOKEN[model.chainId] ?? "https://sepolia.basescan.org/token/"}${CONTRACT_ADDRESS}?a=${model.tokenId}`
    : null;

  const onFork = () => {
    if (!address) { toast.error("Connect your wallet to fork"); return; }
    forkMutation.mutate({ id: model.id, data: { ownerAddress: address } });
  };

  return (
    <div className="container py-10 px-4 mx-auto max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 border-b border-border/40 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2 flex-wrap">
            <Link href={`/profile/${model.ownerAddress}`} className="text-primary hover:underline text-lg font-medium">
              {model.ownerUsername}
            </Link>
            <span className="text-muted-foreground">/</span>
            <h1 className="text-3xl font-bold tracking-tight">{model.name}</h1>
            {model.isOnChain && (
              <Badge className="bg-primary/15 text-primary border border-primary/30 gap-1 text-xs">
                <Shield className="w-3 h-3" /> On-Chain
              </Badge>
            )}
          </div>
          {model.forkedFromId != null && (
            <ForkedFromBadge sourceId={model.forkedFromId} />
          )}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <Badge variant="secondary" className="bg-secondary/50">{model.task}</Badge>
            <Badge variant="outline">{model.framework}</Badge>
            {model.license && <Badge variant="outline" className="border-border/40">{model.license}</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <StarButton modelId={model.id} initialCount={model.starCount} />
          <Button variant="outline" className="gap-2" onClick={onFork} disabled={forkMutation.isPending || isOwner}>
            <GitFork className="w-4 h-4" />
            Fork
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 h-5 text-xs">{model.forkCount ?? 0}</Badge>
          </Button>
          <Button variant="default" className="gap-2">
            <Download className="w-4 h-4" /> Download
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="bg-card/30 border border-border/40">
              <TabsTrigger value="readme" className="gap-1.5"><FileCode2 className="w-4 h-4" /> README</TabsTrigger>
              <TabsTrigger value="versions" className="gap-1.5"><GitBranch className="w-4 h-4" /> Versions</TabsTrigger>
              <TabsTrigger value="discussions" className="gap-1.5"><MessageSquare className="w-4 h-4" /> Discussions</TabsTrigger>
              <TabsTrigger value="prs" className="gap-1.5"><GitPullRequest className="w-4 h-4" /> Pull Requests</TabsTrigger>
            </TabsList>

            <TabsContent value="readme" className="mt-6">
              {model.readme ? (
                <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
                  <ReactMarkdown>{model.readme}</ReactMarkdown>
                </div>
              ) : (
                <div className="text-center py-20 bg-card/10 border border-border/40 rounded-lg">
                  <FileCode2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground">No README provided for this model.</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="versions" className="mt-6">
              <VersionsPanel modelId={model.id} isOwner={!!isOwner} address={address} queryClient={queryClient} />
            </TabsContent>

            <TabsContent value="discussions" className="mt-6">
              <DiscussionsPanel modelId={model.id} address={address} queryClient={queryClient} />
            </TabsContent>

            <TabsContent value="prs" className="mt-6">
              <PullRequestsPanel modelId={model.id} address={address} isOwner={!!isOwner} queryClient={queryClient} />
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-6">
          <Card className="bg-card/40 backdrop-blur border-border/40">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Model Details</h3>
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><Layers className="w-4 h-4" /> Parameters</dt>
                  <dd className="font-mono">{model.parameterCount || "Unknown"}</dd>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><Download className="w-4 h-4" /> Downloads</dt>
                  <dd className="font-mono">{model.downloadCount}</dd>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><GitFork className="w-4 h-4" /> Forks</dt>
                  <dd className="font-mono">{model.forkCount ?? 0}</dd>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><Calendar className="w-4 h-4" /> Updated</dt>
                  <dd>{new Date(model.updatedAt).toLocaleDateString()}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-muted-foreground flex items-center gap-2"><Wallet className="w-4 h-4" /> Owner</dt>
                  <dd>
                    <Link href={`/profile/${model.ownerAddress}`} className="font-mono text-xs text-primary hover:underline" title={model.ownerAddress}>
                      {model.ownerAddress.slice(0, 6)}…{model.ownerAddress.slice(-4)}
                    </Link>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {model.isOnChain && model.tokenId != null && (
            <Card className="bg-card/40 backdrop-blur border-primary/25" style={{ boxShadow: "0 0 24px -8px hsl(240 90% 53% / 0.2)" }}>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-primary/80 flex items-center gap-2">
                  <Shield className="w-4 h-4" /> On-Chain Ownership
                </h3>
                <dl className="space-y-4 text-sm">
                  <div className="flex justify-between items-center pb-4 border-b border-border/40">
                    <dt className="text-muted-foreground flex items-center gap-2"><Hash className="w-4 h-4" /> Token ID</dt>
                    <dd>
                      {basescanToken ? (
                        <a href={basescanToken} target="_blank" rel="noreferrer" className="font-mono text-primary hover:underline flex items-center gap-1">
                          #{model.tokenId}<ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (<span className="font-mono text-primary">#{model.tokenId}</span>)}
                    </dd>
                  </div>
                  {chainName && (
                    <div className="flex justify-between items-center pb-4 border-b border-border/40">
                      <dt className="text-muted-foreground flex items-center gap-2"><GitCommitHorizontal className="w-4 h-4" /> Network</dt>
                      <dd className="font-medium">{chainName}</dd>
                    </div>
                  )}
                  {model.txHash && (
                    <div className="pb-4 border-b border-border/40">
                      <dt className="text-muted-foreground text-xs mb-1.5">Transaction</dt>
                      <dd>
                        {basescanTx ? (
                          <a href={basescanTx} target="_blank" rel="noreferrer" className="font-mono text-xs text-primary hover:underline break-all flex items-start gap-1">
                            {model.txHash.slice(0, 22)}…{model.txHash.slice(-6)}
                            <ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
                          </a>
                        ) : (<span className="font-mono text-xs break-all">{model.txHash}</span>)}
                      </dd>
                    </div>
                  )}
                  {CONTRACT_ADDRESS && (
                    <div>
                      <dt className="text-muted-foreground text-xs mb-1.5">Contract</dt>
                      <dd className="font-mono text-xs text-muted-foreground break-all">
                        {CONTRACT_ADDRESS.slice(0, 10)}…{CONTRACT_ADDRESS.slice(-6)}
                      </dd>
                    </div>
                  )}
                </dl>
              </CardContent>
            </Card>
          )}

          <AskAboutModel modelId={model.id} modelName={model.name} />

          {model.sourceUrl && (
            <Card className="bg-card/40 backdrop-blur border-border/40">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Github className="w-4 h-4" /> Source
                </h3>
                <a href={model.sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline break-all flex items-start gap-1.5">
                  <Github className="w-4 h-4 shrink-0 mt-0.5" />
                  {model.sourceUrl.replace(/^https?:\/\/(www\.)?/, "")}
                  <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 opacity-60" />
                </a>
              </CardContent>
            </Card>
          )}

          {model.ipfsCid && (
            <Card className="bg-card/40 backdrop-blur border-border/40">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Link2 className="w-4 h-4" /> IPFS Storage
                </h3>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-muted-foreground text-xs mb-1">Content ID</dt>
                    <dd>
                      <a href={`https://ipfs.io/ipfs/${model.ipfsCid}`} target="_blank" rel="noopener noreferrer"
                        className="font-mono text-xs text-primary hover:underline break-all flex items-start gap-1">
                        {model.ipfsCid}<ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
                      </a>
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          )}

          <ForksCard modelId={model.id} />

          {model.ipfsCid && (
            <Card className="bg-card/40 backdrop-blur border-border/40">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Download from IPFS</h3>
                <div className="bg-background rounded-md p-4 font-mono text-xs overflow-x-auto border border-border/40">
                  <div className="text-muted-foreground mb-2"># Via public gateway</div>
                  <div className="mb-4 break-all">curl -L https://ipfs.io/ipfs/{model.ipfsCid} -o model.json</div>
                  <div className="text-muted-foreground mb-2"># Or with a local IPFS node</div>
                  <div className="break-all">ipfs get {model.ipfsCid}</div>
                </div>
              </CardContent>
            </Card>
          )}

          {model.tags && model.tags.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {model.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="bg-secondary/30 hover:bg-secondary/50 font-normal">{tag}</Badge>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ForkedFromBadge({ sourceId }: { sourceId: number }) {
  const { data } = useGetModel(sourceId, {
    query: { queryKey: getGetModelQueryKey(sourceId) }
  });
  return (
    <div className="text-sm text-muted-foreground flex items-center gap-1.5">
      <GitFork className="w-3.5 h-3.5" />
      forked from{" "}
      {data ? (
        <Link href={`/models/${sourceId}`} className="text-primary hover:underline">
          {data.ownerUsername}/{data.name}
        </Link>
      ) : (<span>#{sourceId}</span>)}
    </div>
  );
}

function ForksCard({ modelId }: { modelId: number }) {
  const { data } = useListModelForks(modelId, { query: { queryKey: getListModelForksQueryKey(modelId) } });
  if (!data || data.items.length === 0) return null;
  return (
    <Card className="bg-card/40 backdrop-blur border-border/40">
      <CardContent className="p-6">
        <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
          <GitFork className="w-4 h-4" /> Forks ({data.items.length})
        </h3>
        <div className="space-y-2">
          {data.items.slice(0, 5).map((f) => (
            <Link key={f.id} href={`/models/${f.id}`} className="block text-sm hover:underline text-primary truncate">
              {f.ownerUsername}/{f.name}
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------- Versions Panel ----------------

function VersionsPanel({ modelId, isOwner, address, queryClient }: { modelId: number; isOwner: boolean; address?: string; queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useListModelVersions(modelId, { query: { queryKey: getListModelVersionsQueryKey(modelId) } });
  const [open, setOpen] = useState(false);
  const [version, setVersion] = useState("");
  const [changelog, setChangelog] = useState("");
  const [ipfsCid, setIpfsCid] = useState("");

  const create = useCreateModelVersion({
    mutation: {
      onSuccess: () => {
        toast.success("Version published");
        queryClient.invalidateQueries({ queryKey: getListModelVersionsQueryKey(modelId) });
        queryClient.invalidateQueries({ queryKey: getGetModelQueryKey(modelId) });
        setOpen(false); setVersion(""); setChangelog(""); setIpfsCid("");
      },
      onError: (e: any) => toast.error(e?.message ?? "Failed to publish version"),
    },
  });

  const onSubmit = () => {
    if (!address) { toast.error("Connect wallet"); return; }
    if (!version.trim()) { toast.error("Version required"); return; }
    create.mutate({ id: modelId, data: { version: version.trim(), changelog: changelog.trim() || null, ipfsCid: ipfsCid.trim() || null, authorAddress: address } });
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Versions</h2>
        {isOwner && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="gap-1.5"><Plus className="w-4 h-4" /> New version</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Publish new version</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <Input placeholder="Version (e.g. v1.2.0)" value={version} onChange={(e) => setVersion(e.target.value)} />
                <Textarea placeholder="Changelog (optional)" value={changelog} onChange={(e) => setChangelog(e.target.value)} rows={4} />
                <Input placeholder="IPFS CID (optional)" value={ipfsCid} onChange={(e) => setIpfsCid(e.target.value)} />
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={onSubmit} disabled={create.isPending}>Publish</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {isLoading ? <Skeleton className="h-24 w-full" /> : !data || data.items.length === 0 ? (
        <EmptyState icon={GitBranch} text="No versions yet" />
      ) : (
        <div className="space-y-3">
          {data.items.map((v) => (
            <Card key={v.id} className="bg-card/30 border-border/40">
              <CardContent className="p-4">
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="font-mono text-xs">{v.version}</Badge>
                      <span className="text-xs text-muted-foreground">by {v.authorUsername ?? `${v.authorAddress.slice(0, 6)}…`}</span>
                      <span className="text-xs text-muted-foreground">• {timeAgo(v.createdAt)}</span>
                    </div>
                    {v.changelog && <p className="text-sm text-muted-foreground whitespace-pre-wrap">{v.changelog}</p>}
                  </div>
                  {v.ipfsCid && (
                    <a href={`https://ipfs.io/ipfs/${v.ipfsCid}`} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline shrink-0 flex items-center gap-1">
                      IPFS <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------- Discussions Panel ----------------

function DiscussionsPanel({ modelId, address, queryClient }: { modelId: number; address?: string; queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useListDiscussions(modelId, { query: { queryKey: getListDiscussionsQueryKey(modelId) } });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  const create = useCreateDiscussion({
    mutation: {
      onSuccess: (d) => {
        toast.success("Discussion opened");
        queryClient.invalidateQueries({ queryKey: getListDiscussionsQueryKey(modelId) });
        setOpen(false); setTitle(""); setBody("");
        setSelectedId(d.id);
      },
      onError: (e: any) => toast.error(e?.message ?? "Failed to open discussion"),
    },
  });

  if (selectedId != null) {
    return <DiscussionThreadView discussionId={selectedId} address={address} onBack={() => setSelectedId(null)} queryClient={queryClient} />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Discussions</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5" disabled={!address}><Plus className="w-4 h-4" /> New discussion</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Start a discussion</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <Textarea placeholder="What's on your mind?" value={body} onChange={(e) => setBody(e.target.value)} rows={6} />
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => {
                if (!address) return;
                if (!title.trim() || !body.trim()) { toast.error("Title and body required"); return; }
                create.mutate({ id: modelId, data: { authorAddress: address, title: title.trim(), body: body.trim() } });
              }} disabled={create.isPending}>Open</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {isLoading ? <Skeleton className="h-24 w-full" /> : !data || data.items.length === 0 ? (
        <EmptyState icon={MessageSquare} text="No discussions yet" />
      ) : (
        <div className="space-y-2">
          {data.items.map((d) => (
            <button key={d.id} onClick={() => setSelectedId(d.id)} className="w-full text-left">
              <Card className="bg-card/30 border-border/40 hover:border-primary/40 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <MessageSquare className={`w-4 h-4 mt-1 ${d.isClosed ? "text-muted-foreground" : "text-primary"}`} />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{d.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        by {d.authorUsername ?? `${d.authorAddress.slice(0, 6)}…`} • {timeAgo(d.createdAt)} • {d.commentCount} comments
                      </div>
                    </div>
                    {d.isClosed && <Badge variant="outline" className="text-xs">Closed</Badge>}
                  </div>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function DiscussionThreadView({ discussionId, address, onBack, queryClient }: { discussionId: number; address?: string; onBack: () => void; queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useGetDiscussion(discussionId, { query: { queryKey: getGetDiscussionQueryKey(discussionId) } });
  const [comment, setComment] = useState("");
  const addComment = useAddDiscussionComment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDiscussionQueryKey(discussionId) });
        setComment("");
      },
      onError: (e: any) => toast.error(e?.message ?? "Failed"),
    },
  });

  if (isLoading || !data) return <Skeleton className="h-48 w-full" />;
  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack}>← Back to discussions</Button>
      <div>
        <h2 className="text-2xl font-bold mb-1">{data.title}</h2>
        <div className="text-sm text-muted-foreground mb-4">
          opened by {data.authorUsername ?? `${data.authorAddress.slice(0, 6)}…`} • {timeAgo(data.createdAt)}
        </div>
      </div>
      <Card className="bg-card/30 border-border/40"><CardContent className="p-4 whitespace-pre-wrap text-sm">{data.body}</CardContent></Card>
      {data.comments.map((c) => (
        <Card key={c.id} className="bg-card/20 border-border/40 ml-6">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-2">{c.authorUsername ?? `${c.authorAddress.slice(0, 6)}…`} • {timeAgo(c.createdAt)}</div>
            <div className="text-sm whitespace-pre-wrap">{c.body}</div>
          </CardContent>
        </Card>
      ))}
      {address && !data.isClosed && (
        <div className="space-y-2">
          <Textarea placeholder="Add a comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
          <Button size="sm" disabled={addComment.isPending || !comment.trim()} onClick={() => {
            addComment.mutate({ id: discussionId, data: { authorAddress: address, body: comment.trim() } });
          }}>Comment</Button>
        </div>
      )}
    </div>
  );
}

// ---------------- Pull Requests Panel ----------------

function PullRequestsPanel({ modelId, address, isOwner, queryClient }: { modelId: number; address?: string; isOwner: boolean; queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useListPullRequests(modelId, { query: { queryKey: getListPullRequestsQueryKey(modelId) } });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [proposedReadme, setProposedReadme] = useState("");
  const [proposedDescription, setProposedDescription] = useState("");

  const create = useCreatePullRequest({
    mutation: {
      onSuccess: (pr) => {
        toast.success("PR opened");
        queryClient.invalidateQueries({ queryKey: getListPullRequestsQueryKey(modelId) });
        setOpen(false); setTitle(""); setBody(""); setProposedReadme(""); setProposedDescription("");
        setSelectedId(pr.id);
      },
      onError: (e: any) => toast.error(e?.message ?? "Failed to open PR"),
    },
  });

  if (selectedId != null) {
    return <PullRequestThreadView prId={selectedId} modelId={modelId} address={address} isOwner={isOwner} onBack={() => setSelectedId(null)} queryClient={queryClient} />;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Pull Requests</h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-1.5" disabled={!address}><Plus className="w-4 h-4" /> New PR</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>Open a pull request</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
              <Textarea placeholder="Description (optional)" value={body} onChange={(e) => setBody(e.target.value)} rows={3} />
              <div>
                <label className="text-xs text-muted-foreground">Proposed README (leave blank to keep)</label>
                <Textarea value={proposedReadme} onChange={(e) => setProposedReadme(e.target.value)} rows={6} className="font-mono text-xs" />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Proposed Description (leave blank to keep)</label>
                <Input value={proposedDescription} onChange={(e) => setProposedDescription(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={() => {
                if (!address) return;
                if (!title.trim()) { toast.error("Title required"); return; }
                if (!proposedReadme.trim() && !proposedDescription.trim()) { toast.error("Propose a README or description change"); return; }
                create.mutate({ id: modelId, data: {
                  authorAddress: address, title: title.trim(), body: body.trim() || null,
                  proposedReadme: proposedReadme.trim() || null,
                  proposedDescription: proposedDescription.trim() || null,
                } });
              }} disabled={create.isPending}>Open PR</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
      {isLoading ? <Skeleton className="h-24 w-full" /> : !data || data.items.length === 0 ? (
        <EmptyState icon={GitPullRequest} text="No pull requests yet" />
      ) : (
        <div className="space-y-2">
          {data.items.map((pr) => (
            <button key={pr.id} onClick={() => setSelectedId(pr.id)} className="w-full text-left">
              <Card className="bg-card/30 border-border/40 hover:border-primary/40 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <GitPullRequest className={`w-4 h-4 mt-1 ${pr.status === "open" ? "text-primary" : pr.status === "merged" ? "text-purple-400" : "text-muted-foreground"}`} />
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{pr.title}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        by {pr.authorUsername ?? `${pr.authorAddress.slice(0, 6)}…`} • {timeAgo(pr.createdAt)} • {pr.commentCount} comments
                      </div>
                    </div>
                    <Badge variant="outline" className={`text-xs ${pr.status === "merged" ? "border-purple-500/40 text-purple-300" : pr.status === "closed" ? "" : "border-primary/40 text-primary"}`}>
                      {pr.status}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PullRequestThreadView({ prId, modelId, address, isOwner, onBack, queryClient }: { prId: number; modelId: number; address?: string; isOwner: boolean; onBack: () => void; queryClient: ReturnType<typeof useQueryClient> }) {
  const { data, isLoading } = useGetPullRequest(prId, { query: { queryKey: getGetPullRequestQueryKey(prId) } });
  const [comment, setComment] = useState("");

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getGetPullRequestQueryKey(prId) });
    queryClient.invalidateQueries({ queryKey: getListPullRequestsQueryKey(modelId) });
    queryClient.invalidateQueries({ queryKey: getGetModelQueryKey(modelId) });
  };

  const addComment = useAddPullRequestComment({
    mutation: {
      onSuccess: () => { invalidate(); setComment(""); },
      onError: (e: any) => toast.error(e?.message ?? "Failed"),
    },
  });
  const merge = useMergePullRequest({
    mutation: {
      onSuccess: () => { toast.success("PR merged"); invalidate(); },
      onError: (e: any) => toast.error(e?.message ?? "Merge failed"),
    },
  });
  const close = useClosePullRequest({
    mutation: {
      onSuccess: () => { toast.success("PR closed"); invalidate(); },
      onError: (e: any) => toast.error(e?.message ?? "Close failed"),
    },
  });

  if (isLoading || !data) return <Skeleton className="h-48 w-full" />;
  const isAuthor = address && data.authorAddress.toLowerCase() === address.toLowerCase();
  const canClose = address && (isOwner || isAuthor) && data.status === "open";
  const canMerge = address && isOwner && data.status === "open";

  return (
    <div className="space-y-4">
      <Button variant="ghost" size="sm" onClick={onBack}>← Back to PRs</Button>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold mb-1">{data.title}</h2>
          <div className="text-sm text-muted-foreground">
            opened by {data.authorUsername ?? `${data.authorAddress.slice(0, 6)}…`} • {timeAgo(data.createdAt)}
            {data.mergedAt && <> • merged {timeAgo(data.mergedAt)}</>}
          </div>
        </div>
        <Badge variant="outline" className={data.status === "merged" ? "border-purple-500/40 text-purple-300" : data.status === "open" ? "border-primary/40 text-primary" : ""}>
          {data.status}
        </Badge>
      </div>

      {data.body && <Card className="bg-card/30 border-border/40"><CardContent className="p-4 whitespace-pre-wrap text-sm">{data.body}</CardContent></Card>}

      {(data.proposedReadme || data.proposedDescription) && (
        <Card className="bg-primary/5 border-primary/30">
          <CardContent className="p-4 space-y-3">
            <div className="text-xs uppercase tracking-wider text-primary/80 font-semibold">Proposed Changes</div>
            {data.proposedDescription && (
              <div>
                <div className="text-xs text-muted-foreground mb-1">New description</div>
                <div className="text-sm">{data.proposedDescription}</div>
              </div>
            )}
            {data.proposedReadme && (
              <div>
                <div className="text-xs text-muted-foreground mb-1">New README</div>
                <pre className="text-xs font-mono whitespace-pre-wrap bg-background/50 p-3 rounded border border-border/40 max-h-72 overflow-auto">{data.proposedReadme}</pre>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {data.comments.map((c) => (
        <Card key={c.id} className="bg-card/20 border-border/40 ml-6">
          <CardContent className="p-4">
            <div className="text-xs text-muted-foreground mb-2">{c.authorUsername ?? `${c.authorAddress.slice(0, 6)}…`} • {timeAgo(c.createdAt)}</div>
            <div className="text-sm whitespace-pre-wrap">{c.body}</div>
          </CardContent>
        </Card>
      ))}

      {address && data.status === "open" && (
        <div className="space-y-2">
          <Textarea placeholder="Add a comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={3} />
          <div className="flex justify-between">
            <Button size="sm" variant="outline" disabled={addComment.isPending || !comment.trim()} onClick={() => {
              addComment.mutate({ id: prId, data: { authorAddress: address, body: comment.trim() } });
            }}>Comment</Button>
            <div className="flex gap-2">
              {canClose && (
                <Button size="sm" variant="outline" className="gap-1.5" disabled={close.isPending} onClick={() => close.mutate({ id: prId, data: { actorAddress: address } })}>
                  <X className="w-4 h-4" /> Close
                </Button>
              )}
              {canMerge && (
                <Button size="sm" className="gap-1.5 bg-purple-600 hover:bg-purple-500" disabled={merge.isPending} onClick={() => merge.mutate({ id: prId, data: { actorAddress: address } })}>
                  <Check className="w-4 h-4" /> Merge
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <div className="text-center py-16 bg-card/10 border border-border/40 rounded-lg">
      <Icon className="w-10 h-10 text-muted-foreground mx-auto mb-3 opacity-50" />
      <p className="text-muted-foreground text-sm">{text}</p>
    </div>
  );
}
