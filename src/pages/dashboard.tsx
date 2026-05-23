import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import {
  useGetUserDashboard,
  useUpdateModel,
  useDeleteModel,
  useTransferModel,
  useUpdateDataset,
  useDeleteDataset,
  useTransferDataset,
} from "@pullbase/api-client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import {
  LayoutDashboard, Download, Star, GitFork, MessageSquare, GitPullRequest,
  Edit2, Trash2, Send, Eye, EyeOff, Lock, Box, Database, Inbox, Settings as SettingsIcon,
} from "lucide-react";

type Tab = "models" | "datasets" | "inbox" | "settings";

export default function DashboardPage() {
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState<Tab>("models");

  if (!isConnected || !address) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <LayoutDashboard className="w-12 h-12 text-primary mx-auto mb-6" />
        <h1 className="text-2xl font-bold mb-3">Dashboard</h1>
        <p className="text-muted-foreground mb-8">
          Connect your wallet to manage your models, datasets, and incoming pull requests.
        </p>
        <div className="flex justify-center">
          <ConnectButton label="Connect Wallet" />
        </div>
      </div>
    );
  }

  return <DashboardInner walletAddress={address} tab={tab} setTab={setTab} />;
}

function DashboardInner({ walletAddress, tab, setTab }: { walletAddress: string; tab: Tab; setTab: (t: Tab) => void }) {
  const { data, isLoading, refetch } = useGetUserDashboard(walletAddress);
  const dash = data as DashboardData | undefined;

  const totals = dash?.totals;
  const models = dash?.models ?? [];
  const datasets = dash?.datasets ?? [];
  const inbox = dash?.inbox ?? [];

  const tabs: { id: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: "models",   label: "Models",   icon: <Box className="w-4 h-4" />,        count: totals?.modelCount },
    { id: "datasets", label: "Datasets", icon: <Database className="w-4 h-4" />,   count: totals?.datasetCount },
    { id: "inbox",    label: "Inbox",    icon: <Inbox className="w-4 h-4" />,      count: (totals?.openPrCount ?? 0) + (totals?.openDiscussionCount ?? 0) },
    { id: "settings", label: "Settings", icon: <SettingsIcon className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <LayoutDashboard className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold">Your Dashboard</h1>
        </div>
        <p className="text-sm text-muted-foreground">
          Wallet: <span className="font-mono">{walletAddress.slice(0, 10)}…{walletAddress.slice(-8)}</span>
        </p>
      </div>

      {totals && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mb-8">
          <StatCard label="Models"      value={totals.modelCount} />
          <StatCard label="Datasets"    value={totals.datasetCount} />
          <StatCard label="Downloads"   value={totals.totalDownloads} icon={<Download className="w-3.5 h-3.5" />} />
          <StatCard label="Stars"       value={totals.totalStars}     icon={<Star className="w-3.5 h-3.5" />} />
          <StatCard label="Forks"       value={totals.totalForks}     icon={<GitFork className="w-3.5 h-3.5" />} />
          <StatCard label="Open PRs"    value={totals.openPrCount}    icon={<GitPullRequest className="w-3.5 h-3.5" />} />
        </div>
      )}

      <div className="border-b border-border/40 mb-6 flex gap-1 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm border-b-2 transition-colors whitespace-nowrap ${
              tab === t.id
                ? "border-primary text-foreground font-medium"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-testid={`tab-${t.id}`}
          >
            {t.icon}
            {t.label}
            {typeof t.count === "number" && t.count > 0 && (
              <Badge variant="secondary" className="text-xs">{t.count}</Badge>
            )}
          </button>
        ))}
      </div>

      {isLoading && <div className="text-muted-foreground text-sm py-12 text-center">Loading…</div>}

      {!isLoading && tab === "models"   && <ModelsTab   models={models}     walletAddress={walletAddress} onChange={refetch} />}
      {!isLoading && tab === "datasets" && <DatasetsTab datasets={datasets} walletAddress={walletAddress} onChange={refetch} />}
      {!isLoading && tab === "inbox"    && <InboxTab    inbox={inbox} />}
      {!isLoading && tab === "settings" && <SettingsTab models={models} datasets={datasets} walletAddress={walletAddress} onChange={refetch} />}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number; icon?: React.ReactNode }) {
  return (
    <div className="border border-border/40 rounded-lg p-4 bg-card/40">
      <div className="text-xs text-muted-foreground uppercase tracking-wider flex items-center gap-1.5 mb-2">
        {icon}{label}
      </div>
      <div className="text-2xl font-bold tabular-nums">{value.toLocaleString()}</div>
    </div>
  );
}

function VisibilityBadge({ v }: { v?: string }) {
  if (v === "private")  return <Badge variant="outline" className="gap-1"><Lock className="w-3 h-3" />Private</Badge>;
  if (v === "unlisted") return <Badge variant="outline" className="gap-1"><EyeOff className="w-3 h-3" />Unlisted</Badge>;
  return <Badge variant="outline" className="gap-1"><Eye className="w-3 h-3" />Public</Badge>;
}

type DashModel = {
  id: number; name: string; description?: string | null; readme?: string | null;
  task: string; framework: string; license: string; visibility?: string;
  sourceUrl?: string | null;
  ownerAddress: string; isOnChain?: boolean; forkedFromId?: number | null;
  downloadCount: number; starCount: number; forkCount: number;
  openPrCount: number; openDiscussionCount: number; versionCount: number;
  tags?: string[];
};
type DashDataset = {
  id: number; name: string; description?: string | null; readme?: string | null;
  task: string; format: string; license: string; visibility?: string;
  sourceUrl?: string | null;
  ownerAddress: string; isOnChain?: boolean;
  downloadCount: number; starCount: number;
  tags?: string[];
};
type InboxItem = {
  kind: "pr" | "discussion"; id: number; modelId: number; modelName: string;
  title: string; authorAddress: string; authorUsername?: string | null;
  commentCount?: number; status?: string | null; createdAt: string;
};
type DashboardData = {
  models: DashModel[]; datasets: DashDataset[]; inbox: InboxItem[];
  totals: {
    modelCount: number; datasetCount: number; totalDownloads: number;
    totalStars: number; totalForks: number; openPrCount: number; openDiscussionCount: number;
  };
};

function ModelsTab({ models, walletAddress, onChange }: { models: DashModel[]; walletAddress: string; onChange: () => void }) {
  const [editing, setEditing] = useState<DashModel | null>(null);
  const [deleting, setDeleting] = useState<DashModel | null>(null);

  if (models.length === 0) {
    return (
      <EmptyState
        icon={<Box className="w-10 h-10" />}
        title="No models yet"
        message="Publish your first model to see it here."
        cta={{ href: "/publish", label: "Publish a model" }}
      />
    );
  }

  return (
    <>
      <div className="grid gap-3">
        {models.map((m) => (
          <div key={m.id} className="border border-border/40 rounded-lg p-4 bg-card/40 hover:border-border transition-colors">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <Link href={`/models/${m.id}`} className="font-semibold hover:text-primary truncate" data-testid={`link-model-${m.id}`}>
                    {m.name}
                  </Link>
                  <VisibilityBadge v={m.visibility} />
                  {m.isOnChain && <Badge variant="default" className="text-xs">On-chain</Badge>}
                  {m.forkedFromId && <Badge variant="secondary" className="text-xs gap-1"><GitFork className="w-3 h-3" />Fork</Badge>}
                </div>
                {m.description && <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{m.description}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Download className="w-3 h-3" />{m.downloadCount}</span>
                  <span className="flex items-center gap-1"><Star className="w-3 h-3" />{m.starCount}</span>
                  <span className="flex items-center gap-1"><GitFork className="w-3 h-3" />{m.forkCount}</span>
                  <span className="flex items-center gap-1"><GitPullRequest className="w-3 h-3" />{m.openPrCount} open</span>
                  <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" />{m.openDiscussionCount} open</span>
                  <span>{m.versionCount} version{m.versionCount === 1 ? "" : "s"}</span>
                  <span className="text-foreground/40">·</span>
                  <span>{m.task}</span>
                  <span>{m.framework}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" size="sm" onClick={() => setEditing(m)} data-testid={`button-edit-model-${m.id}`}>
                  <Edit2 className="w-3.5 h-3.5 mr-1" />Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setDeleting(m)} className="text-destructive hover:text-destructive" data-testid={`button-delete-model-${m.id}`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <EditModelDialog
          model={editing}
          walletAddress={walletAddress}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); onChange(); }}
        />
      )}
      {deleting && (
        <DeleteConfirm
          title={`Delete model "${deleting.name}"?`}
          description="This will permanently remove the model record, its tags, versions, discussions, and pull requests from PullBase. The file on IPFS remains. This action cannot be undone."
          kind="model"
          id={deleting.id}
          walletAddress={walletAddress}
          onClose={() => setDeleting(null)}
          onDeleted={() => { setDeleting(null); onChange(); }}
        />
      )}
    </>
  );
}

function EditModelDialog({ model, walletAddress, onClose, onSaved }: {
  model: DashModel; walletAddress: string; onClose: () => void; onSaved: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = useState(model.name);
  const [description, setDescription] = useState(model.description ?? "");
  const [readme, setReadme] = useState((model as DashModel & { readme?: string | null }).readme ?? "");
  const [task, setTask] = useState(model.task);
  const [framework, setFramework] = useState(model.framework);
  const [license, setLicense] = useState(model.license);
  const [visibility, setVisibility] = useState(model.visibility ?? "public");
  const [sourceUrl, setSourceUrl] = useState(model.sourceUrl ?? "");
  const [tagsText, setTagsText] = useState((model.tags ?? []).join(", "));
  const { mutateAsync, isPending } = useUpdateModel();

  async function save() {
    try {
      await mutateAsync({
        id: model.id,
        data: {
          walletAddress, name, description: description || null, readme: readme || null,
          task, framework, license, visibility, sourceUrl: sourceUrl.trim() || null,
          tags: tagsText.split(",").map((t: string) => t.trim()).filter(Boolean),
        },
      });
      toast({ title: "Model updated" });
      onSaved();
    } catch (e) {
      toast({ title: "Update failed", description: String(e), variant: "destructive" });
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit model</DialogTitle>
          <DialogDescription>Update metadata. README changes apply to the database only — IPFS files are immutable.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} data-testid="input-edit-model-name" /></Field>
          <Field label="Description"><Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <Field label="README (markdown)"><Textarea rows={6} value={readme} onChange={(e) => setReadme(e.target.value)} className="font-mono text-xs" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Task"><Input value={task} onChange={(e) => setTask(e.target.value)} /></Field>
            <Field label="Framework"><Input value={framework} onChange={(e) => setFramework(e.target.value)} /></Field>
            <Field label="License"><Input value={license} onChange={(e) => setLicense(e.target.value)} /></Field>
            <Field label="Visibility">
              <Select value={visibility} onValueChange={setVisibility}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public — listed and indexable</SelectItem>
                  <SelectItem value="unlisted">Unlisted — link-only access</SelectItem>
                  <SelectItem value="private">Private — only you can see it</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Source on GitHub (optional)">
            <Input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://github.com/owner/repo" className="font-mono text-sm" />
          </Field>
          <Field label="Tags (comma-separated)">
            <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="nlp, transformers, llama" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={isPending} data-testid="button-save-model">{isPending ? "Saving…" : "Save changes"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs text-muted-foreground uppercase tracking-wider">{label}</Label>
      {children}
    </div>
  );
}

function DatasetsTab({ datasets, walletAddress, onChange }: { datasets: DashDataset[]; walletAddress: string; onChange: () => void }) {
  const [editing, setEditing] = useState<DashDataset | null>(null);
  const [deleting, setDeleting] = useState<DashDataset | null>(null);

  if (datasets.length === 0) {
    return (
      <EmptyState
        icon={<Database className="w-10 h-10" />}
        title="No datasets yet"
        message="Publish your first dataset to see it here."
        cta={{ href: "/publish-dataset", label: "Publish a dataset" }}
      />
    );
  }

  return (
    <>
      <div className="grid gap-3">
        {datasets.map((d) => (
          <div key={d.id} className="border border-border/40 rounded-lg p-4 bg-card/40">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <Link href={`/datasets/${d.id}`} className="font-semibold hover:text-primary truncate" data-testid={`link-dataset-${d.id}`}>
                    {d.name}
                  </Link>
                  <VisibilityBadge v={d.visibility} />
                  {d.isOnChain && <Badge variant="default" className="text-xs">On-chain</Badge>}
                </div>
                {d.description && <p className="text-sm text-muted-foreground line-clamp-1 mb-2">{d.description}</p>}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Download className="w-3 h-3" />{d.downloadCount}</span>
                  <span className="flex items-center gap-1"><Star className="w-3 h-3" />{d.starCount}</span>
                  <span className="text-foreground/40">·</span>
                  <span>{d.task}</span>
                  <span>{d.format}</span>
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <Button variant="outline" size="sm" onClick={() => setEditing(d)} data-testid={`button-edit-dataset-${d.id}`}>
                  <Edit2 className="w-3.5 h-3.5 mr-1" />Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setDeleting(d)} className="text-destructive hover:text-destructive" data-testid={`button-delete-dataset-${d.id}`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <EditDatasetDialog
          dataset={editing}
          walletAddress={walletAddress}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); onChange(); }}
        />
      )}
      {deleting && (
        <DeleteConfirm
          title={`Delete dataset "${deleting.name}"?`}
          description="This will permanently remove the dataset record from PullBase. The file on IPFS remains. This action cannot be undone."
          kind="dataset"
          id={deleting.id}
          walletAddress={walletAddress}
          onClose={() => setDeleting(null)}
          onDeleted={() => { setDeleting(null); onChange(); }}
        />
      )}
    </>
  );
}

function EditDatasetDialog({ dataset, walletAddress, onClose, onSaved }: {
  dataset: DashDataset; walletAddress: string; onClose: () => void; onSaved: () => void;
}) {
  const { toast } = useToast();
  const [name, setName] = useState(dataset.name);
  const [description, setDescription] = useState(dataset.description ?? "");
  const [readme, setReadme] = useState((dataset as DashDataset & { readme?: string | null }).readme ?? "");
  const [task, setTask] = useState(dataset.task);
  const [format, setFormat] = useState(dataset.format);
  const [license, setLicense] = useState(dataset.license);
  const [visibility, setVisibility] = useState(dataset.visibility ?? "public");
  const [sourceUrl, setSourceUrl] = useState(dataset.sourceUrl ?? "");
  const [tagsText, setTagsText] = useState((dataset.tags ?? []).join(", "));
  const { mutateAsync, isPending } = useUpdateDataset();

  async function save() {
    try {
      await mutateAsync({
        id: dataset.id,
        data: {
          walletAddress, name, description: description || null, readme: readme || null,
          task, format, license, visibility, sourceUrl: sourceUrl.trim() || null,
          tags: tagsText.split(",").map((t: string) => t.trim()).filter(Boolean),
        },
      });
      toast({ title: "Dataset updated" });
      onSaved();
    } catch (e) {
      toast({ title: "Update failed", description: String(e), variant: "destructive" });
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Edit dataset</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          <Field label="Name"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="Description"><Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></Field>
          <Field label="README"><Textarea rows={6} value={readme} onChange={(e) => setReadme(e.target.value)} className="font-mono text-xs" /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Task"><Input value={task} onChange={(e) => setTask(e.target.value)} /></Field>
            <Field label="Format"><Input value={format} onChange={(e) => setFormat(e.target.value)} /></Field>
            <Field label="License"><Input value={license} onChange={(e) => setLicense(e.target.value)} /></Field>
            <Field label="Visibility">
              <Select value={visibility} onValueChange={setVisibility}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="unlisted">Unlisted</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field label="Source on GitHub (optional)">
            <Input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://github.com/owner/repo" className="font-mono text-sm" />
          </Field>
          <Field label="Tags (comma-separated)">
            <Input value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={isPending}>{isPending ? "Saving…" : "Save changes"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function DeleteConfirm({ title, description, kind, id, walletAddress, onClose, onDeleted }: {
  title: string; description: string; kind: "model" | "dataset"; id: number;
  walletAddress: string; onClose: () => void; onDeleted: () => void;
}) {
  const { toast } = useToast();
  const delModel = useDeleteModel();
  const delDataset = useDeleteDataset();
  const mut = kind === "model" ? delModel : delDataset;

  async function confirm() {
    try {
      await mut.mutateAsync({ id, data: { walletAddress } });
      toast({ title: `${kind === "model" ? "Model" : "Dataset"} deleted` });
      onDeleted();
    } catch (e) {
      toast({ title: "Delete failed", description: String(e), variant: "destructive" });
    }
  }

  return (
    <AlertDialog open onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={confirm} className="bg-destructive hover:bg-destructive/90" data-testid="button-confirm-delete">
            {mut.isPending ? "Deleting…" : "Delete permanently"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function InboxTab({ inbox }: { inbox: InboxItem[] }) {
  if (inbox.length === 0) {
    return (
      <EmptyState
        icon={<Inbox className="w-10 h-10" />}
        title="Inbox is empty"
        message="When someone opens a pull request or discussion on one of your models, it will appear here."
      />
    );
  }
  return (
    <div className="grid gap-2">
      {inbox.map((item) => (
        <Link
          key={`${item.kind}-${item.id}`}
          href={item.kind === "pr" ? `/models/${item.modelId}?tab=prs` : `/models/${item.modelId}?tab=discussions`}
          className="block border border-border/40 rounded-lg p-4 bg-card/40 hover:border-primary transition-colors"
          data-testid={`inbox-item-${item.kind}-${item.id}`}
        >
          <div className="flex items-start gap-3">
            <div className={`shrink-0 mt-0.5 ${item.kind === "pr" ? "text-emerald-400" : "text-blue-400"}`}>
              {item.kind === "pr" ? <GitPullRequest className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{item.title}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {item.kind === "pr" ? "PR" : "Discussion"} on <span className="font-medium text-foreground/80">{item.modelName}</span>
                {" · "}by {item.authorUsername ?? `${item.authorAddress.slice(0, 8)}…`}
                {typeof item.commentCount === "number" && item.commentCount > 0 && ` · ${item.commentCount} comment${item.commentCount === 1 ? "" : "s"}`}
                {" · "}{new Date(item.createdAt).toLocaleDateString()}
              </div>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

function SettingsTab({ models, datasets, walletAddress, onChange }: {
  models: DashModel[]; datasets: DashDataset[]; walletAddress: string; onChange: () => void;
}) {
  const allItems = useMemo(() => [
    ...models.map((m) => ({ kind: "model" as const, id: m.id, name: m.name, visibility: m.visibility, isOnChain: m.isOnChain })),
    ...datasets.map((d) => ({ kind: "dataset" as const, id: d.id, name: d.name, visibility: d.visibility, isOnChain: d.isOnChain })),
  ], [models, datasets]);

  if (allItems.length === 0) {
    return <EmptyState icon={<SettingsIcon className="w-10 h-10" />} title="Nothing to manage" message="Publish a model or dataset first." />;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Visibility</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Public items are listed everywhere. Unlisted are accessible by direct link. Private are visible only to you.
        </p>
        <div className="border border-border/40 rounded-lg divide-y divide-border/40">
          {allItems.map((it) => (
            <VisibilityRow key={`${it.kind}-${it.id}`} item={it} walletAddress={walletAddress} onChange={onChange} />
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Transfer ownership</h2>
        <p className="text-xs text-muted-foreground mb-4">
          Transfers the database record to another wallet. <strong>Important:</strong> if the item is on-chain (NFT), you must also
          transfer the NFT via your wallet's contract <code className="font-mono">transferFrom</code> call — this dashboard
          does not move on-chain tokens.
        </p>
        <div className="border border-border/40 rounded-lg divide-y divide-border/40">
          {allItems.map((it) => (
            <TransferRow key={`${it.kind}-${it.id}`} item={it} walletAddress={walletAddress} onChange={onChange} />
          ))}
        </div>
      </div>
    </div>
  );
}

type Item = { kind: "model" | "dataset"; id: number; name: string; visibility?: string; isOnChain?: boolean };

function VisibilityRow({ item, walletAddress, onChange }: { item: Item; walletAddress: string; onChange: () => void }) {
  const { toast } = useToast();
  const [v, setV] = useState(item.visibility ?? "public");
  const updateModel = useUpdateModel();
  const updateDataset = useUpdateDataset();

  async function apply(next: string) {
    setV(next);
    try {
      if (item.kind === "model") {
        await updateModel.mutateAsync({ id: item.id, data: { walletAddress, visibility: next } });
      } else {
        await updateDataset.mutateAsync({ id: item.id, data: { walletAddress, visibility: next } });
      }
      toast({ title: "Visibility updated" });
      onChange();
    } catch (e) {
      setV(item.visibility ?? "public");
      toast({ title: "Update failed", description: String(e), variant: "destructive" });
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium truncate">{item.name}</div>
        <div className="text-xs text-muted-foreground capitalize">{item.kind}</div>
      </div>
      <Select value={v} onValueChange={apply}>
        <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="public">Public</SelectItem>
          <SelectItem value="unlisted">Unlisted</SelectItem>
          <SelectItem value="private">Private</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}

function TransferRow({ item, walletAddress, onChange }: { item: Item; walletAddress: string; onChange: () => void }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [newOwner, setNewOwner] = useState("");
  const transferModel = useTransferModel();
  const transferDataset = useTransferDataset();
  const mut = item.kind === "model" ? transferModel : transferDataset;

  async function submit() {
    if (!/^0x[a-fA-F0-9]{40}$/.test(newOwner)) {
      toast({ title: "Invalid address", description: "Must be a valid 0x… 40-hex wallet address", variant: "destructive" });
      return;
    }
    try {
      await mut.mutateAsync({ id: item.id, data: { walletAddress, newOwnerAddress: newOwner } });
      toast({ title: "Ownership transferred", description: `Database record now owned by ${newOwner.slice(0, 10)}…` });
      setOpen(false);
      setNewOwner("");
      onChange();
    } catch (e) {
      toast({ title: "Transfer failed", description: String(e), variant: "destructive" });
    }
  }

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium truncate">{item.name}</div>
        <div className="text-xs text-muted-foreground capitalize">
          {item.kind}{item.isOnChain && " · on-chain — also requires NFT transferFrom"}
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <Button variant="outline" size="sm" onClick={() => setOpen(true)} data-testid={`button-transfer-${item.kind}-${item.id}`}>
          <Send className="w-3.5 h-3.5 mr-1" />Transfer
        </Button>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Transfer ownership of "{item.name}"</DialogTitle>
            <DialogDescription>
              The new owner will be able to edit, delete, and manage this {item.kind}.
              {item.isOnChain && " On-chain NFT must be transferred separately from your wallet."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <Field label="New owner wallet address (0x…)">
              <Input
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="0x1234…"
                className="font-mono"
                data-testid="input-new-owner"
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={submit} disabled={mut.isPending} data-testid="button-confirm-transfer">
              {mut.isPending ? "Transferring…" : "Transfer ownership"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EmptyState({ icon, title, message, cta }: {
  icon: React.ReactNode; title: string; message: string; cta?: { href: string; label: string };
}) {
  return (
    <div className="border border-dashed border-border/40 rounded-lg py-16 text-center">
      <div className="text-muted-foreground mx-auto mb-4 flex justify-center">{icon}</div>
      <div className="font-semibold mb-1">{title}</div>
      <div className="text-sm text-muted-foreground mb-6">{message}</div>
      {cta && (
        <Link href={cta.href}>
          <Button>{cta.label}</Button>
        </Link>
      )}
    </div>
  );
}
