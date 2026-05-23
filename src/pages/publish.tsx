import { useState, useRef, useEffect } from "react";
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useChainId } from "wagmi";
import { useCreateModel, usePinModelMetadata, useSaveOnchain, useAiGenerateModelCard, useImportGithubFile } from "@pullbase/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, Loader2, Upload, Link2, Cpu, X, FileUp, Shield, ExternalLink, AlertCircle, Sparkles, Github } from "lucide-react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const TASKS = ["text-generation", "text-classification", "image-classification", "object-detection", "translation", "summarization", "question-answering", "embedding", "other"];
const FRAMEWORKS = ["PyTorch", "TensorFlow", "JAX", "ONNX", "Transformers", "Diffusers", "Keras", "Other"];
const LICENSES = ["MIT", "Apache-2.0", "CC-BY-4.0", "CC-BY-SA-4.0", "OpenRAIL", "GPL-3.0", "Proprietary", "Other"];

const MINT_ABI = [
  {
    inputs: [{ internalType: "string", name: "cid", type: "string" }],
    name: "mint",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;

const CONTRACT_ADDRESS = (import.meta.env.VITE_CONTRACT_ADDRESS ?? "") as `0x${string}`;

const CHAIN_NAMES: Record<number, string> = { 8453: "Base", 84532: "Base Sepolia" };
const BASESCAN_TX: Record<number, string> = {
  8453: "https://basescan.org/tx/",
  84532: "https://sepolia.basescan.org/tx/",
};

const TRANSFER_SIG = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
function parseTokenId(logs: readonly { topics: readonly string[] }[]): number | null {
  const log = logs.find(
    (l) => l.topics[0]?.toLowerCase() === TRANSFER_SIG && l.topics.length === 4,
  );
  return log ? parseInt(log.topics[3], 16) : null;
}

type Step = 1 | 2 | 3;

interface FormData {
  name: string; description: string; readme: string;
  task: string; framework: string; license: string;
  parameterCount: string; tagInput: string; tags: string[];
  sourceUrl: string;
}

export default function Publish() {
  const { address, isConnected } = useAccount();
  const chainId = useChainId();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>({
    name: "", description: "", readme: "", task: "", framework: "",
    license: "", parameterCount: "", tagInput: "", tags: [], sourceUrl: "",
  });
  const [githubImportUrl, setGithubImportUrl] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileCid, setFileCid] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [createdModelId, setCreatedModelId] = useState<number | null>(null);
  const [ipfsCid, setIpfsCid] = useState<string | null>(null);
  const [isDev, setIsDev] = useState(false);

  const [mintDone, setMintDone] = useState(false);
  const [mintTokenId, setMintTokenId] = useState<number | null>(null);
  const [mintTxHash, setMintTxHash] = useState<string | null>(null);

  const { mutate: pinMetadata, isPending: isPinning } = usePinModelMetadata();
  const { mutate: createModel, isPending: isCreating } = useCreateModel();
  const { mutate: saveOnchain, isPending: isSaving } = useSaveOnchain();
  const { mutateAsync: generateCard, isPending: isGenerating } = useAiGenerateModelCard();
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

  async function aiAutoFill() {
    if (!form.name || !form.task || !form.framework) {
      toast({ title: "Fill name, task, and framework first", variant: "destructive" });
      return;
    }
    try {
      const result = await generateCard({
        data: {
          name: form.name,
          task: form.task,
          framework: form.framework,
          parameterCount: form.parameterCount || null,
        },
      });
      setForm((f) => ({
        ...f,
        description: result.description,
        readme: result.readme,
        tags: Array.from(new Set([...f.tags, ...result.tags])),
      }));
      toast({ title: "Model card generated", description: `${result.tags.length} tags + README filled.` });
    } catch (err) {
      toast({ title: "Generation failed", description: String(err), variant: "destructive" });
    }
  }

  const { data: writtenTxHash, writeContract, isPending: isMinting, error: writeError } = useWriteContract();
  const { data: receipt, isSuccess: receiptSuccess, isLoading: isConfirming } = useWaitForTransactionReceipt({
    hash: writtenTxHash,
  });

  useEffect(() => {
    if (!receiptSuccess || !receipt || !createdModelId || !ipfsCid || mintDone) return;
    const tokenId = parseTokenId(receipt.logs as { topics: readonly string[] }[]);
    if (tokenId === null) {
      toast({ title: "Mint succeeded but could not parse token ID", variant: "destructive" });
      return;
    }
    const txChainId = chainId;
    saveOnchain(
      { id: createdModelId, data: { txHash: writtenTxHash!, tokenId, ipfsCid, chainId: txChainId } },
      {
        onSuccess: () => {
          setMintDone(true);
          setMintTokenId(tokenId);
          setMintTxHash(writtenTxHash!);
          toast({ title: "Model minted!", description: `Token #${tokenId} on ${CHAIN_NAMES[txChainId] ?? "chain " + txChainId}` });
        },
        onError: (err) => {
          toast({ title: "Mint recorded on chain, but saving failed", description: String(err), variant: "destructive" });
        },
      },
    );
  }, [receiptSuccess, receipt]);

  const set = (field: keyof FormData, value: string) => setForm((f) => ({ ...f, [field]: value }));

  function addTag() {
    const t = form.tagInput.trim().toLowerCase();
    if (t && !form.tags.includes(t)) setForm((f) => ({ ...f, tags: [...f.tags, t], tagInput: "" }));
    else setForm((f) => ({ ...f, tagInput: "" }));
  }
  function removeTag(tag: string) { setForm((f) => ({ ...f, tags: f.tags.filter((t) => t !== tag) })); }

  async function uploadFile(file: File): Promise<string | null> {
    setIsUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/models/upload", { method: "POST", body: formData });
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error ?? `Upload failed: ${res.status}`);
      }
      return ((await res.json()) as { cid: string }).cid;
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
      { data: { name: form.name, description: form.description || null, framework: form.framework, license: form.license, task: form.task, parameterCount: form.parameterCount || null, ownerAddress: address, tags: form.tags, fileCid: resolvedFileCid ?? null } },
      {
        onSuccess: (pinResult) => {
          setIpfsCid(pinResult.cid);
          setIsDev(pinResult.isDev);
          createModel(
            { data: { name: form.name, slug: form.name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""), description: form.description || null, readme: form.readme || null, ownerAddress: address, task: form.task, framework: form.framework, license: form.license, parameterCount: form.parameterCount || null, tags: form.tags, isOnChain: false, ipfsCid: pinResult.cid, txHash: null, tokenId: null, chainId: null, sourceUrl: form.sourceUrl.trim() || null } },
            {
              onSuccess: (model) => { setCreatedModelId(model.id); setStep(3); },
              onError: (err) => { toast({ title: "Failed to create model record", description: String(err), variant: "destructive" }); },
            },
          );
        },
        onError: (err) => { toast({ title: "IPFS upload failed", description: String(err), variant: "destructive" }); },
      },
    );
  }

  function handleMint() {
    if (!ipfsCid || !CONTRACT_ADDRESS) return;
    writeContract({ address: CONTRACT_ADDRESS, abi: MINT_ABI, functionName: "mint", args: [ipfsCid] });
  }

  if (!isConnected) {
    return (
      <div className="container mx-auto max-w-2xl py-20 px-4 text-center">
        <Cpu className="w-16 h-16 text-primary mx-auto mb-4 opacity-60" />
        <h1 className="text-3xl font-bold mb-3">Publish a Model</h1>
        <p className="text-muted-foreground mb-8">Connect your wallet to publish a model on PullBase.</p>
        <div className="flex justify-center"><ConnectButton label="Connect Wallet to Continue" /></div>
      </div>
    );
  }

  const stepLabels = ["Metadata", "Publish to IPFS", "Mint Ownership"];
  const stepIcons = [
    <Upload key={1} className="w-4 h-4" />,
    <Link2 key={2} className="w-4 h-4" />,
    <Shield key={3} className="w-4 h-4" />,
  ];

  const isStepDone = (s: Step) => {
    if (s === 1) return step > 1;
    if (s === 2) return step > 2;
    if (s === 3) return mintDone;
    return false;
  };

  return (
    <div className="container mx-auto max-w-2xl py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-1">Publish a Model</h1>
        <p className="text-muted-foreground text-sm">Share your model with the community — stored on IPFS, owned on Base</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 mb-10">
        {([1, 2, 3] as Step[]).map((s, i) => {
          const done = isStepDone(s);
          const active = step === s && !mintDone;
          return (
            <div key={s} className="flex items-center gap-2">
              {i > 0 && <div className={`h-px w-5 ${done || active ? "bg-primary" : "bg-border"}`} />}
              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${active ? "bg-primary text-black" : done ? "bg-primary/20 text-primary" : "bg-card/40 text-muted-foreground border border-border/40"}`}>
                {done ? <CheckCircle2 className="w-4 h-4" /> : stepIcons[i]}
                {stepLabels[i]}
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Step 1: Metadata ── */}
      {step === 1 && (
        <Card className="bg-card/40 border-border/40">
          <CardContent className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2 space-y-1.5">
                <Label>Model Name *</Label>
                <Input placeholder="my-awesome-model" value={form.name} onChange={(e) => set("name", e.target.value)} className="font-mono" />
              </div>
              <div className="space-y-1.5">
                <Label>Task *</Label>
                <Select value={form.task} onValueChange={(v) => set("task", v)}>
                  <SelectTrigger><SelectValue placeholder="Select task" /></SelectTrigger>
                  <SelectContent>{TASKS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Framework *</Label>
                <Select value={form.framework} onValueChange={(v) => set("framework", v)}>
                  <SelectTrigger><SelectValue placeholder="Select framework" /></SelectTrigger>
                  <SelectContent>{FRAMEWORKS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>License *</Label>
                <Select value={form.license} onValueChange={(v) => set("license", v)}>
                  <SelectTrigger><SelectValue placeholder="Select license" /></SelectTrigger>
                  <SelectContent>{LICENSES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Parameter Count</Label>
                <Input placeholder="7B" value={form.parameterCount} onChange={(e) => set("parameterCount", e.target.value)} className="font-mono" />
              </div>
              <div className="col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={aiAutoFill}
                  disabled={isGenerating || !form.name || !form.task || !form.framework}
                  className="w-full border-primary/40 hover:border-primary/60 hover:bg-primary/5 text-primary"
                >
                  {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating model card…</> : <><Sparkles className="w-4 h-4 mr-2" />Auto-fill description, README & tags with AI</>}
                </Button>
                <p className="text-xs text-muted-foreground mt-1.5">
                  AI writes professional content from your name + task + framework. Edit before publishing.
                </p>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Description</Label>
                <Textarea placeholder="Brief description of your model..." value={form.description} onChange={(e) => set("description", e.target.value)} rows={3} />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>README (Markdown)</Label>
                <Textarea placeholder="# My Model&#10;&#10;Describe your model in detail..." value={form.readme} onChange={(e) => set("readme", e.target.value)} rows={6} className="font-mono text-xs" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="flex items-center gap-1.5"><Github className="w-3.5 h-3.5" />Source on GitHub <span className="text-muted-foreground font-normal text-xs">(optional)</span></Label>
                <Input placeholder="https://github.com/owner/repo" value={form.sourceUrl} onChange={(e) => set("sourceUrl", e.target.value)} className="font-mono text-sm" />
                <p className="text-xs text-muted-foreground">Link to repo or training code. Shown as a "Source" link on the model page.</p>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label>Tags</Label>
                <div className="flex gap-2">
                  <Input placeholder="Add a tag..." value={form.tagInput} onChange={(e) => set("tagInput", e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }} className="font-mono text-sm" />
                  <Button type="button" variant="outline" onClick={addTag}>Add</Button>
                </div>
                {form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.tags.map((t) => (
                      <Badge key={t} variant="secondary" className="bg-secondary/30 gap-1">
                        {t}
                        <button onClick={() => removeTag(t)} className="hover:text-destructive"><X className="w-3 h-3" /></button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <Button className="w-full mt-2" disabled={!form.name || !form.task || !form.framework || !form.license} onClick={() => setStep(2)}>
              Continue to Upload
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ── Step 2: Upload & Publish to IPFS ── */}
      {step === 2 && (
        <Card className="bg-card/40 border-border/40">
          <CardContent className="p-6 space-y-6">
            <div className="rounded-lg bg-background/60 border border-border/40 p-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">name</span><span>{form.name}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">task</span><span>{form.task}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">framework</span><span>{form.framework}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">license</span><span>{form.license}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">owner</span><span className="truncate ml-4">{address?.slice(0, 10)}…</span></div>
            </div>

            <div className="space-y-3">
              <Label className="text-sm">Model File <span className="text-muted-foreground font-normal">(optional — weights, ONNX, safetensors…)</span></Label>
              <input ref={fileRef} type="file" className="hidden" onChange={(e) => { const f = e.target.files?.[0] ?? null; setSelectedFile(f); setFileCid(null); }} />
              {selectedFile ? (
                <div className="flex items-center gap-3 rounded-lg border border-border/40 bg-background/60 p-3">
                  <FileUp className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{selectedFile.name}</p>
                    <p className="text-xs text-muted-foreground">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</p>
                  </div>
                  {fileCid
                    ? <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    : <button onClick={() => { setSelectedFile(null); setFileCid(null); }} className="text-muted-foreground hover:text-destructive"><X className="w-4 h-4" /></button>}
                </div>
              ) : fileCid ? (
                <div className="flex items-center gap-3 rounded-lg border border-border/40 bg-background/60 p-3">
                  <Github className="w-5 h-5 text-primary shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">File imported from GitHub</p>
                    <p className="text-xs text-muted-foreground font-mono truncate">{fileCid}</p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <button onClick={() => setFileCid(null)} className="text-muted-foreground hover:text-destructive"><X className="w-4 h-4" /></button>
                </div>
              ) : (
                <>
                  <button onClick={() => fileRef.current?.click()} className="w-full rounded-lg border border-dashed border-border/60 bg-background/40 p-6 text-center hover:border-primary/40 hover:bg-primary/5 transition-colors">
                    <FileUp className="w-8 h-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                    <p className="text-sm text-muted-foreground">Click to upload model file</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Up to 200 MB — stored on IPFS</p>
                  </button>
                  <div className="flex items-center gap-2">
                    <div className="h-px flex-1 bg-border/40" />
                    <span className="text-[11px] text-muted-foreground uppercase tracking-wider">or import from GitHub</span>
                    <div className="h-px flex-1 bg-border/40" />
                  </div>
                  <div className="flex gap-2">
                    <Input placeholder="https://github.com/owner/repo/blob/main/model.safetensors" value={githubImportUrl} onChange={(e) => setGithubImportUrl(e.target.value)} className="font-mono text-xs" />
                    <Button type="button" variant="outline" onClick={importFromGithub} disabled={isImportingGithub || !githubImportUrl.trim()}>
                      {isImportingGithub ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Github className="w-4 h-4 mr-1" />Import</>}
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted-foreground/70">Paste a GitHub file URL — we fetch it and pin to IPFS (≤100 MB).</p>
                </>
              )}
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1">Back</Button>
              <Button className="flex-1" onClick={handlePublish} disabled={isPinning || isCreating || isUploadingFile}>
                {(isPinning || isCreating || isUploadingFile)
                  ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />{isUploadingFile ? "Uploading file…" : "Publishing to IPFS…"}</>
                  : <><Link2 className="w-4 h-4 mr-2" />Publish to IPFS</>}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Step 3: Mint Ownership NFT ── */}
      {step === 3 && !mintDone && (
        <Card className="bg-card/40 border-border/40">
          <CardContent className="p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold mb-1">Mint Ownership Token</h2>
              <p className="text-sm text-muted-foreground">Prove on-chain ownership of this model by minting an ERC-721 token linked to your IPFS metadata.</p>
            </div>

            {/* IPFS CID summary */}
            {ipfsCid && (
              <div className="rounded-lg bg-background/60 border border-border/40 p-4">
                <p className="text-xs text-muted-foreground mb-1.5">Metadata pinned to IPFS</p>
                <a href={`https://ipfs.io/ipfs/${ipfsCid}`} target="_blank" rel="noreferrer" className="font-mono text-xs text-primary hover:underline break-all flex items-start gap-1">
                  {ipfsCid}<ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
                </a>
                {isDev && <p className="text-[11px] text-muted-foreground/60 mt-1.5">Dev stub CID — configure PINATA_JWT for real IPFS</p>}
              </div>
            )}

            {/* Chain info */}
            <div className="rounded-lg bg-background/60 border border-border/40 p-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">network</span><span>{CHAIN_NAMES[chainId] ?? `Chain ${chainId}`}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">contract</span>
                <span className="truncate ml-4 text-xs">{CONTRACT_ADDRESS ? `${CONTRACT_ADDRESS.slice(0, 10)}…${CONTRACT_ADDRESS.slice(-6)}` : "not configured"}</span>
              </div>
              <div className="flex justify-between"><span className="text-muted-foreground">function</span><span>mint(cid)</span></div>
            </div>

            {!CONTRACT_ADDRESS && (
              <div className="flex items-start gap-2 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-sm text-yellow-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Contract address not configured (<code className="font-mono text-xs">VITE_CONTRACT_ADDRESS</code>). You can skip mint for now — the model is already published on IPFS.</span>
              </div>
            )}

            {writeError && (
              <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{writeError.message?.split("\n")[0] ?? "Transaction failed"}</span>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" asChild className="flex-1">
                <Link href={`/models/${createdModelId}`}>Skip — View Model</Link>
              </Button>
              <Button
                className="flex-1 gap-2"
                onClick={handleMint}
                disabled={!CONTRACT_ADDRESS || isMinting || isConfirming || isSaving}
              >
                {isMinting
                  ? <><Loader2 className="w-4 h-4 animate-spin" />Confirm in wallet…</>
                  : isConfirming
                    ? <><Loader2 className="w-4 h-4 animate-spin" />Confirming tx…</>
                    : isSaving
                      ? <><Loader2 className="w-4 h-4 animate-spin" />Saving…</>
                      : <><Shield className="w-4 h-4" />Mint Ownership Token</>}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── Success ── */}
      {mintDone && (
        <Card className="bg-card/40 border-primary/20">
          <CardContent className="p-8 flex flex-col items-center text-center gap-5">
            <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold mb-1">Model published &amp; minted!</h2>
              <p className="text-sm text-muted-foreground">Your model is live on PullBase and owned on {CHAIN_NAMES[chainId] ?? "chain " + chainId}.</p>
            </div>

            <div className="w-full space-y-3">
              {ipfsCid && (
                <div className="rounded-lg bg-background/60 border border-border/40 p-3 text-left">
                  <p className="text-xs text-muted-foreground mb-1">IPFS CID</p>
                  <a href={`https://ipfs.io/ipfs/${ipfsCid}`} target="_blank" rel="noreferrer" className="font-mono text-xs text-primary hover:underline break-all">{ipfsCid}</a>
                </div>
              )}
              {mintTokenId !== null && mintTxHash && (
                <div className="rounded-lg bg-background/60 border border-border/40 p-3 text-left">
                  <div className="flex justify-between items-center mb-1.5">
                    <p className="text-xs text-muted-foreground">Token ID</p>
                    <p className="font-mono text-sm font-bold text-primary">#{mintTokenId}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">Transaction</p>
                  <a
                    href={`${BASESCAN_TX[chainId] ?? "https://sepolia.basescan.org/tx/"}${mintTxHash}`}
                    target="_blank" rel="noreferrer"
                    className="font-mono text-xs text-primary hover:underline break-all flex items-start gap-1"
                  >
                    {mintTxHash}<ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="flex gap-3 w-full">
              <Button asChild className="flex-1"><Link href={`/models/${createdModelId}`}>View Model</Link></Button>
              <Button variant="outline" asChild className="flex-1"><Link href="/models">Browse Models</Link></Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
