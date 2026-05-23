import { useState, useRef } from "react";
import { useAccount } from "wagmi";
import { useCreateDataset, usePinDatasetMetadata, useImportGithubFile } from "@pullbase/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Loader2, Upload, Link2, X, Database, Github, FileUp } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const TASKS = ["NLP", "Vision", "Audio", "Multimodal", "Tabular", "Time-Series", "Other"];
const FORMATS = ["CSV", "JSON", "Parquet", "Arrow", "HDF5", "TFRecord", "Other"];
const LICENSES = ["MIT", "Apache-2.0", "CC-BY-4.0", "CC-BY-SA-4.0", "CC0-1.0", "OpenRAIL", "GPL-3.0", "Proprietary", "Other"];
const LANGUAGES = ["English", "Chinese", "Spanish", "French", "German", "Japanese", "Korean", "Arabic", "Multilingual", "Other"];

type Step = 1 | 2;

interface FormData {
  name: string;
  description: string;
  readme: string;
  task: string;
  format: string;
  license: string;
  language: string;
  tagInput: string;
  tags: string[];
  sourceUrl: string;
}

export default function PublishDataset() {
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>({
    name: "", description: "", readme: "", task: "", format: "",
    license: "", language: "", tagInput: "", tags: [], sourceUrl: "",
  });
  const [githubImportUrl, setGithubImportUrl] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileCid, setFileCid] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [createdDatasetId, setCreatedDatasetId] = useState<number | null>(null);
  const [ipfsCid, setIpfsCid] = useState<string | null>(null);
  const [isDev, setIsDev] = useState(false);

  const { mutate: pinMetadata, isPending: isPinning } = usePinDatasetMetadata();
  const { mutate: createDataset, isPending: isCreating } = useCreateDataset();
  const { mutateAsync: importGithub, isPending: isImportingGithub } = useImportGithubFile();

  async function importFromGithub() {
    if (!githubImportUrl.trim()) return;
    try {
      const result = await importGithub({ data: { url: githubImportUrl.trim() } });
      setFileCid(result.cid);
      setSelectedFile(null);
      setForm((f) => ({ ...f, sourceUrl: f.sourceUrl || result.sourceUrl }));
      toast({ title: "Imported from GitHub", description: `${result.filename} pinned to IPFS (${(result.size / 1024).toFixed(1)} KB)` });
    } catch (e) {
      toast({ title: "GitHub import failed", description: String(e), variant: "destructive" });
    }
  }

  const set = (field: keyof FormData, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  function addTag() {
    const t = form.tagInput.trim().toLowerCase();
    if (t && !form.tags.includes(t)) setForm((f) => ({ ...f, tags: [...f.tags, t], tagInput: "" }));
    else setForm((f) => ({ ...f, tagInput: "" }));
  }

  function removeTag(tag: string) {
    setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) }));
  }

  async function uploadFile(file: File): Promise<string | null> {
    setIsUploadingFile(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/datasets/upload", { method: "POST", body: fd });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? `Upload failed: ${res.status}`);
      }
      const json = (await res.json()) as { cid: string };
      return json.cid;
    } catch (err) {
      toast({ title: "File upload failed", description: String(err), variant: "destructive" });
      return null;
    } finally {
      setIsUploadingFile(false);
    }
  }

  async function handlePublish() {
    if (!address) return;

    let resolvedFileCid = fileCid;
    if (selectedFile && !fileCid) {
      resolvedFileCid = await uploadFile(selectedFile);
      if (!resolvedFileCid) return;
      setFileCid(resolvedFileCid);
    }

    pinMetadata(
      {
        data: {
          name: form.name, description: form.description || null,
          format: form.format, license: form.license, task: form.task,
          language: form.language || null, ownerAddress: address,
          tags: form.tags, fileCid: resolvedFileCid ?? null,
        },
      },
      {
        onSuccess: (pinResult) => {
          setIpfsCid(pinResult.cid);
          setIsDev(pinResult.isDev);
          createDataset(
            {
              data: {
                name: form.name,
                slug: form.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""),
                description: form.description || null,
                readme: form.readme || null,
                ownerAddress: address,
                task: form.task, format: form.format, license: form.license,
                language: form.language || null,
                tags: form.tags,
                isOnChain: false,
                ipfsCid: pinResult.cid,
                txHash: null, tokenId: null, chainId: null,
                sourceUrl: form.sourceUrl.trim() || null,
              },
            },
            {
              onSuccess: (ds) => {
                setCreatedDatasetId(ds.id);
                toast({ title: "Dataset published!", description: "Your dataset is now live on PullBase." });
              },
              onError: (err) => {
                toast({ title: "Failed to publish dataset", description: String(err), variant: "destructive" });
              },
            }
          );
        },
        onError: (err) => {
          toast({ title: "Upload failed", description: String(err), variant: "destructive" });
        },
      }
    );
  }

  const step1Valid = form.name.trim() && form.task && form.format && form.license;
  const isWorking = isPinning || isCreating || isUploadingFile;

  if (!isConnected) {
    return (
      <div className="container py-20 px-4 text-center mx-auto max-w-xl">
        <Database className="w-16 h-16 text-muted-foreground mx-auto mb-6 opacity-40" />
        <h1 className="text-2xl font-bold mb-2">Publish a Dataset</h1>
        <p className="text-muted-foreground mb-6">Connect your wallet to publish a dataset on PullBase.</p>
        <div className="flex justify-center">
          <ConnectButton label="Connect Wallet to Continue" />
        </div>
      </div>
    );
  }

  const stepLabels = ["Metadata", "Upload & Publish"];

  return (
    <div className="container py-10 px-4 mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Publish Dataset</h1>
        <p className="text-muted-foreground text-sm">Share your dataset with the community via IPFS</p>
      </div>

      <div className="flex items-center gap-2 mb-8">
        {([1, 2] as Step[]).map((s, i) => {
          const done = step > s || (s === 2 && createdDatasetId !== null);
          const active = step === s && !createdDatasetId;
          return (
            <div key={s} className="flex items-center gap-2">
              {i > 0 && <div className={`w-8 h-px ${done || active ? "bg-primary" : "bg-border/40"} mx-1`} />}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                done ? "bg-primary border-primary text-black" :
                active ? "border-primary text-primary" :
                "border-border/40 text-muted-foreground"
              }`}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              <span className={`text-sm ${active ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                {stepLabels[i]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Step 1 */}
      {step === 1 && (
        <Card className="bg-card/40 backdrop-blur border-border/40">
          <CardContent className="p-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="name">Dataset Name *</Label>
              <Input id="name" placeholder="my-awesome-dataset" value={form.name} onChange={(e) => set("name", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="desc">Description</Label>
              <Textarea id="desc" placeholder="What does this dataset contain?" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Task Category *</Label>
                <Select value={form.task} onValueChange={(v) => set("task", v)}>
                  <SelectTrigger><SelectValue placeholder="Select task" /></SelectTrigger>
                  <SelectContent>{TASKS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Format *</Label>
                <Select value={form.format} onValueChange={(v) => set("format", v)}>
                  <SelectTrigger><SelectValue placeholder="Select format" /></SelectTrigger>
                  <SelectContent>{FORMATS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>License *</Label>
                <Select value={form.license} onValueChange={(v) => set("license", v)}>
                  <SelectTrigger><SelectValue placeholder="Select license" /></SelectTrigger>
                  <SelectContent>{LICENSES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Language</Label>
                <Select value={form.language} onValueChange={(v) => set("language", v)}>
                  <SelectTrigger><SelectValue placeholder="Select language" /></SelectTrigger>
                  <SelectContent>{LANGUAGES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-1.5"><Github className="w-3.5 h-3.5" />Source on GitHub <span className="text-muted-foreground font-normal text-xs">(optional)</span></Label>
              <Input placeholder="https://github.com/owner/repo" value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} className="font-mono text-sm" />
              <p className="text-xs text-muted-foreground">Link to repo or data-prep code. Shown as a "Source" link on the dataset page.</p>
            </div>
            <div className="space-y-2">
              <Label>Tags</Label>
              <div className="flex gap-2">
                <Input placeholder="Add a tag..." value={form.tagInput} onChange={(e) => set("tagInput", e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} />
                <Button type="button" variant="outline" size="sm" onClick={addTag}>Add</Button>
              </div>
              {form.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {form.tags.map((t) => (
                    <Badge key={t} variant="secondary" className="gap-1 cursor-pointer" onClick={() => removeTag(t)}>
                      {t} <X className="w-3 h-3" />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="readme">README (Markdown)</Label>
              <Textarea id="readme" placeholder="## Dataset Description..." rows={5} value={form.readme} onChange={(e) => set("readme", e.target.value)} />
            </div>
            <Button className="w-full" onClick={() => setStep(2)} disabled={!step1Valid}>
              Continue to Upload
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step 2 */}
      {step === 2 && !createdDatasetId && (
        <Card className="bg-card/40 backdrop-blur border-border/40">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Upload className="w-4 h-4" /> Dataset File
                <span className="text-muted-foreground font-normal">(optional — up to 200 MB)</span>
              </Label>
              <div
                className="border-2 border-dashed border-border/40 rounded-lg p-8 text-center cursor-pointer hover:border-primary/40 transition-colors"
                onClick={() => fileRef.current?.click()}
              >
                {selectedFile ? (
                  <div>
                    <p className="font-medium text-sm">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    {fileCid && <p className="text-xs text-primary mt-2 font-mono">{fileCid.slice(0, 12)}…</p>}
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Click to select a dataset file</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Stored permanently on IPFS</p>
                  </>
                )}
              </div>
              <input ref={fileRef} type="file" className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) { setSelectedFile(f); setFileCid(null); } }} />

              {!selectedFile && (
                <>
                  <div className="flex items-center gap-2 mt-2">
                    <div className="h-px flex-1 bg-border/40" />
                    <span className="text-[11px] text-muted-foreground uppercase tracking-wider">or import from GitHub</span>
                    <div className="h-px flex-1 bg-border/40" />
                  </div>
                  <div className="flex gap-2">
                    <Input placeholder="https://github.com/owner/repo/blob/main/data.csv" value={githubImportUrl} onChange={(e) => setGithubImportUrl(e.target.value)} className="font-mono text-xs" />
                    <Button type="button" variant="outline" onClick={importFromGithub} disabled={isImportingGithub || !githubImportUrl.trim()}>
                      {isImportingGithub ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Github className="w-4 h-4 mr-1" />Import</>}
                    </Button>
                  </div>
                  {fileCid && !selectedFile && (
                    <div className="flex items-center gap-2 text-xs text-primary"><CheckCircle2 className="w-3.5 h-3.5" />Imported to IPFS: <span className="font-mono truncate">{fileCid}</span></div>
                  )}
                  <p className="text-[11px] text-muted-foreground/70">Paste a GitHub file URL — we fetch it and pin to IPFS (≤100 MB).</p>
                </>
              )}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>Back</Button>
              <Button className="flex-1" onClick={handlePublish} disabled={isWorking}>
                {isWorking
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />{isUploadingFile ? "Uploading…" : "Publishing…"}</>
                  : <><Link2 className="w-4 h-4 mr-2" />Publish Dataset</>}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Success state */}
      {createdDatasetId !== null && (
        <Card className="bg-card/40 border-primary/20">
          <CardContent className="p-8 flex flex-col items-center text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">Dataset published!</h2>
              <p className="text-sm text-muted-foreground">Your dataset is now live and available to the community.</p>
            </div>
            {ipfsCid && (
              <div className="w-full rounded-lg bg-background/60 border border-border/40 p-3 text-left">
                <p className="text-xs text-muted-foreground mb-1">IPFS CID</p>
                <a
                  href={`https://ipfs.io/ipfs/${ipfsCid}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-xs text-primary hover:underline break-all"
                >
                  {ipfsCid}
                </a>
                {isDev && <p className="text-[11px] text-muted-foreground/60 mt-1">Dev mode — stub CID (configure Pinata JWT for real IPFS)</p>}
              </div>
            )}
            <div className="flex gap-3 w-full">
              <Button asChild className="flex-1">
                <Link href={`/datasets/${createdDatasetId}`}>View Dataset</Link>
              </Button>
              <Button variant="outline" asChild className="flex-1">
                <Link href="/datasets">Browse Datasets</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
