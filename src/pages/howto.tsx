import { Link } from "wouter";
import { useState } from "react";
import { BookOpen, Upload, Search, GitFork, Wallet, Building2, ChevronDown, ChevronRight, Bot } from "lucide-react";

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="bg-background border border-border/40 rounded-lg p-4 font-mono text-xs text-muted-foreground overflow-x-auto mb-4 leading-relaxed">
      <code>{children}</code>
    </pre>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-4">
      <span className="shrink-0 w-7 h-7 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-bold flex items-center justify-center mt-0.5">{n}</span>
      <div className="flex-1 text-sm text-muted-foreground leading-relaxed">{children}</div>
    </li>
  );
}

function GuideCard({ icon, id, title, summary, children }: {
  icon: React.ReactNode;
  id: string;
  title: string;
  summary: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div id={id} className="rounded-xl border border-border/40 bg-card/30 overflow-hidden scroll-mt-24">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-start gap-4 p-6 text-left hover:bg-card/50 transition-colors"
      >
        <div className="shrink-0 w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="font-semibold mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground">{summary}</p>
        </div>
        {open
          ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
          : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0 mt-1" />
        }
      </button>
      {open && (
        <div className="px-6 pb-6 border-t border-border/30 pt-5 space-y-5">
          {children}
        </div>
      )}
    </div>
  );
}

export default function HowTo() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <BookOpen className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">How-to Guide</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Step-by-step Guides</h1>
          <p className="text-muted-foreground">
            Practical walkthroughs for the most common tasks on PullBase.
            Click any guide to expand the steps.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">

        {/* Publish flow diagram */}
        <div className="rounded-2xl border border-border/40 bg-card/20 px-4 pt-4 pb-3 overflow-x-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">Model Publish Flow</p>
          <svg viewBox="0 0 700 104" className="w-full h-auto block min-w-[380px]" aria-label="Model publish flow">
            <defs>
              <marker id="arr-how" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <polygon points="0 0, 8 3.5, 0 7" fill="#4f63ff" opacity="0.75" />
              </marker>
            </defs>
            {/* Step 1 */}
            <rect x="8" y="12" width="200" height="80" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
            <text x="108" y="36" textAnchor="middle" dominantBaseline="middle" fill="#4f63ff" fontSize="10" fontFamily="ui-monospace,monospace" fontWeight="700">STEP 1</text>
            <text x="108" y="56" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="13" fontFamily="ui-monospace,monospace" fontWeight="600">Metadata</text>
            <text x="108" y="76" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">name · task · license · readme</text>
            {/* Arrow 1→2 */}
            <line x1="208" y1="52" x2="242" y2="52" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-how)" />
            {/* Step 2 */}
            <rect x="245" y="12" width="210" height="80" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="350" y="36" textAnchor="middle" dominantBaseline="middle" fill="#4f63ff" fontSize="10" fontFamily="ui-monospace,monospace" fontWeight="700">STEP 2</text>
            <text x="350" y="56" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="13" fontFamily="ui-monospace,monospace" fontWeight="600">IPFS Publish</text>
            <text x="350" y="76" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">pin to IPFS · get CID · save record</text>
            {/* Arrow 2→3 */}
            <line x1="455" y1="52" x2="489" y2="52" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-how)" />
            {/* Step 3 */}
            <rect x="492" y="12" width="200" height="80" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" strokeDasharray="5 3" />
            <text x="592" y="36" textAnchor="middle" dominantBaseline="middle" fill="#4f63ff" fontSize="10" fontFamily="ui-monospace,monospace" fontWeight="700">STEP 3 · OPTIONAL</text>
            <text x="592" y="56" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="13" fontFamily="ui-monospace,monospace" fontWeight="600">Mint on Base</text>
            <text x="592" y="76" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">ERC-721 · tokenId · txHash</text>
          </svg>
        </div>

        {/* Guide 1 — Connect wallet */}
        <GuideCard
          id="connect-wallet"
          icon={<Wallet className="w-5 h-5" />}
          title="Connect your wallet"
          summary="Set up your identity on PullBase — required to publish models."
        >
          <ol className="space-y-4">
            <Step n={1}>
              Click the <strong className="text-foreground">Connect Wallet</strong> button in the top-right corner of any page.
            </Step>
            <Step n={2}>
              A wallet modal opens — choose your wallet: <strong className="text-foreground">MetaMask</strong>, <strong className="text-foreground">Coinbase Wallet</strong>, <strong className="text-foreground">Rainbow</strong>, or scan with <strong className="text-foreground">WalletConnect</strong>.
            </Step>
            <Step n={3}>
              Approve the connection request in your wallet extension or app.
            </Step>
            <Step n={4}>
              PullBase creates (or retrieves) your user profile using your wallet address as the identifier. No password, no email — your wallet is your account.
            </Step>
            <Step n={5}>
              You're now logged in. Your wallet address appears in the header. You can view your profile at{" "}
              <Link href="/models" className="text-primary hover:underline">/models</Link>{" "}
              or navigate to your profile page.
            </Step>
          </ol>
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-4 text-xs text-muted-foreground">
            <strong className="text-amber-400">Note:</strong> You only need a small amount of ETH on Base network if you want to mint an ownership token (Step 3 of publishing). Browsing and downloading is always free with no wallet required.
          </div>
        </GuideCard>

        {/* Guide 2 — Publish model */}
        <GuideCard
          id="publish-model"
          icon={<Upload className="w-5 h-5" />}
          title="Publish your first model"
          summary="Upload metadata and optionally model weights to IPFS, then mint an ownership token on Base."
        >
          <p className="text-sm text-muted-foreground mb-4">
            Make sure your wallet is connected first. Then navigate to{" "}
            <Link href="/publish" className="text-primary hover:underline">Publish</Link>.
          </p>

          <h4 className="font-semibold text-sm mb-3">Step 1 — Metadata</h4>
          <ol className="space-y-3 mb-5">
            <Step n={1}>Enter your model's <strong className="text-foreground">name</strong> (e.g. <code className="font-mono text-xs bg-card/60 px-1 rounded">my-llm-7b</code>). The slug is auto-generated.</Step>
            <Step n={2}>Select the <strong className="text-foreground">Task</strong> (e.g. Text Generation, Image Classification, Embedding).</Step>
            <Step n={3}>Select the <strong className="text-foreground">Framework</strong> (PyTorch, TensorFlow, ONNX, JAX, Transformers, etc.).</Step>
            <Step n={4}>Select a <strong className="text-foreground">License</strong> (MIT, Apache 2.0, CC-BY, etc.).</Step>
            <Step n={5}>Add <strong className="text-foreground">Tags</strong> to help people find your model (e.g. <code className="font-mono text-xs bg-card/60 px-1 rounded">llm</code>, <code className="font-mono text-xs bg-card/60 px-1 rounded">7b</code>, <code className="font-mono text-xs bg-card/60 px-1 rounded">instruction-tuned</code>).</Step>
            <Step n={6}>Write a <strong className="text-foreground">README</strong> in Markdown — describe what the model does, how to use it, training data, and any known limitations.</Step>
            <Step n={7}>Click <strong className="text-foreground">Continue →</strong>.</Step>
          </ol>

          <h4 className="font-semibold text-sm mb-3">Step 2 — IPFS Publish</h4>
          <ol className="space-y-3 mb-5">
            <Step n={1}><strong className="text-foreground">Optional:</strong> Upload your model weights file (up to 200 MB). It will be pinned to IPFS separately and its CID linked in the metadata.</Step>
            <Step n={2}>Click <strong className="text-foreground">Publish to IPFS</strong>. PullBase pins your metadata JSON to IPFS via Pinata and creates your model record in the database.</Step>
            <Step n={3}>You'll see the IPFS CID for your model. Your model is now publicly discoverable at <Link href="/models" className="text-primary hover:underline">/models</Link>.</Step>
          </ol>

          <h4 className="font-semibold text-sm mb-3">Step 3 — Mint Ownership Token (optional)</h4>
          <ol className="space-y-3 mb-4">
            <Step n={1}>Switch your wallet to <strong className="text-foreground">Base Sepolia</strong> (testnet) or <strong className="text-foreground">Base</strong> (mainnet).</Step>
            <Step n={2}>Click <strong className="text-foreground">Mint Ownership Token</strong>. Your wallet will prompt you to approve the transaction — this calls <code className="font-mono text-xs bg-card/60 px-1 rounded">ModelRegistry.mint(cid)</code> on-chain.</Step>
            <Step n={3}>Wait ~5–15 seconds for the transaction to be confirmed on Base.</Step>
            <Step n={4}>Done — your model now has an ERC-721 ownership token. The token ID and transaction hash appear on your model's page.</Step>
          </ol>
          <div className="rounded-lg border border-border/40 bg-card/30 p-4 text-xs text-muted-foreground">
            <strong className="text-foreground">Gas cost:</strong> Minting on Base mainnet costs fractions of a cent. On Base Sepolia (testnet) it's free — get test ETH from{" "}
            <a href="https://www.alchemy.com/faucets/base-sepolia" target="_blank" rel="noreferrer" className="text-primary hover:underline">Alchemy Faucet</a>.
          </div>
        </GuideCard>

        {/* Guide 3 — Discover */}
        <GuideCard
          id="discover"
          icon={<Search className="w-5 h-5" />}
          title="Discover and download models"
          summary="Find the right model using search, filters, and tags. Download directly from IPFS."
        >
          <ol className="space-y-4">
            <Step n={1}>
              Go to <Link href="/models" className="text-primary hover:underline">/models</Link>.
              Use the <strong className="text-foreground">search bar</strong> to search by name or keyword.
            </Step>
            <Step n={2}>
              Use the filter dropdowns to narrow by <strong className="text-foreground">Task</strong> (e.g. Text Generation), <strong className="text-foreground">Framework</strong> (e.g. ONNX), or <strong className="text-foreground">License</strong> (e.g. MIT).
            </Step>
            <Step n={3}>
              Sort by <strong className="text-foreground">Downloads</strong>, <strong className="text-foreground">Stars</strong>, or <strong className="text-foreground">Newest</strong>.
            </Step>
            <Step n={4}>
              Click a model card to open its detail page. Read the README, check the IPFS CID, download count, tags, and on-chain ownership panel.
            </Step>
            <Step n={5}>
              Copy the <strong className="text-foreground">IPFS CID</strong> shown on the model page and retrieve the content:
            </Step>
          </ol>
          <CodeBlock>{`# Via any public IPFS gateway
curl -L https://ipfs.io/ipfs/<CID> -o model-metadata.json

# Or with a local IPFS node
ipfs get <CID>`}</CodeBlock>
          <Step n={6}>
            <strong className="text-foreground">Star</strong> a model to bookmark it and show appreciation to the author. Stars are stored on PullBase and visible on the model's page.
          </Step>
        </GuideCard>

        {/* Guide 4 — Fork / contribute */}
        <GuideCard
          id="fork"
          icon={<GitFork className="w-5 h-5" />}
          title="Fork and contribute"
          summary="Build on existing models. Publish fine-tunes, quantizations, or derivative works."
        >
          <ol className="space-y-4">
            <Step n={1}>Find the base model you want to fork on the <Link href="/models" className="text-primary hover:underline">/models</Link> page.</Step>
            <Step n={2}>Note the original model's name, owner, and IPFS CID from the detail page.</Step>
            <Step n={3}>Download the base model weights using the CID (see "Discover and download models" above).</Step>
            <Step n={4}>Train, fine-tune, or adapt the model.</Step>
            <Step n={5}>
              Publish your fork: go to <Link href="/publish" className="text-primary hover:underline">/publish</Link> and give your model a new name (e.g. <code className="font-mono text-xs bg-card/60 px-1 rounded">my-llm-7b-finetuned</code>).
            </Step>
            <Step n={6}>
              In your README, credit the original: include the original model name, owner address, and IPFS CID.
            </Step>
            <Step n={7}>Add relevant tags (e.g. <code className="font-mono text-xs bg-card/60 px-1 rounded">fine-tune</code>, <code className="font-mono text-xs bg-card/60 px-1 rounded">quantized</code>) so the community can find your work.</Step>
          </ol>
          <div className="rounded-lg border border-border/40 bg-card/30 p-4 text-xs text-muted-foreground">
            <strong className="text-foreground">License note:</strong> Always check the original model's license before publishing a fork. MIT and Apache 2.0 allow forks freely. Some licenses (e.g. CC-BY) require attribution. Others may restrict commercial use.
          </div>
        </GuideCard>

        {/* Guide 5 — AI Agents */}
        <GuideCard
          id="ai-agents"
          icon={<Bot className="w-5 h-5" />}
          title="Use AI Agents"
          summary="AutoBuilder, RepoAgent, and AskAgent are PullBase platform tools. They work on YOUR behalf — any model they create is owned by your wallet."
        >
          <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-xs text-muted-foreground mb-5">
            <strong className="text-primary">How it works:</strong> PullBase agents are shared AI services — not bots with their own wallets. When you run an agent, it acts <em>for you</em>. Models created are published under <em>your</em> connected wallet address, visible on your Dashboard and profile.
          </div>

          <h4 className="font-semibold text-sm mb-3">AutoBuilder — Design and publish a model</h4>
          <ol className="space-y-3 mb-5">
            <Step n={1}>Connect your wallet — the model AutoBuilder creates will be <strong className="text-foreground">owned by you</strong>.</Step>
            <Step n={2}>Go to <Link href="/agents/autobuilder" className="text-primary hover:underline">Agents → AutoBuilder</Link>.</Step>
            <Step n={3}>Describe the model you want: task, size, framework, use case. Example: <em>"Design a lightweight sentiment classifier for e-commerce product reviews, under 200M params, ONNX-ready."</em></Step>
            <Step n={4}>Click <strong className="text-foreground">Run</strong>. AutoBuilder calls GPT to generate the model spec and publishes it to the database under your wallet address.</Step>
            <Step n={5}>The job result links directly to the new model page — it appears in your Dashboard and in <Link href="/models" className="text-primary hover:underline">/models</Link>.</Step>
          </ol>

          <h4 className="font-semibold text-sm mb-3">RepoAgent — Generate a model card README</h4>
          <ol className="space-y-3 mb-5">
            <Step n={1}>Go to <Link href="/agents/repoagent" className="text-primary hover:underline">Agents → RepoAgent</Link>.</Step>
            <Step n={2}>Enter the <strong className="text-foreground">Model ID</strong> of any model on PullBase.</Step>
            <Step n={3}>RepoAgent reads the model metadata and writes a professional markdown model card (Overview, Intended Use, Limitations, How to Use).</Step>
            <Step n={4}>Copy the output into your model's README via the edit form on the model detail page.</Step>
          </ol>

          <h4 className="font-semibold text-sm mb-3">AskAgent — Ask questions about a model</h4>
          <ol className="space-y-3">
            <Step n={1}>Go to <Link href="/agents/askagent" className="text-primary hover:underline">Agents → AskAgent</Link>.</Step>
            <Step n={2}>Enter the <strong className="text-foreground">Model ID</strong> and your question (e.g. "How many GPU hours does this take to fine-tune?").</Step>
            <Step n={3}>AskAgent answers strictly from the model card — it won't hallucinate facts not in the README.</Step>
          </ol>
        </GuideCard>

        {/* Guide 6 — Organizations */}
        <GuideCard
          id="organizations"
          icon={<Building2 className="w-5 h-5" />}
          title="Publish under an organization"
          summary="Collaborate with a team. Publish models under a shared organization identity."
        >
          <ol className="space-y-4">
            <Step n={1}>
              Browse existing organizations at <Link href="/organizations" className="text-primary hover:underline">/organizations</Link>.
            </Step>
            <Step n={2}>
              Organization creation is coming in Q3 2026. Once available: connect your wallet → click <strong className="text-foreground">New Organization</strong> → set a name, slug, and description.
            </Step>
            <Step n={3}>Invite members by their wallet address.</Step>
            <Step n={4}>
              When publishing a model, select your organization as the publisher. The model appears under the organization's namespace (e.g. <code className="font-mono text-xs bg-card/60 px-1 rounded">my-org/model-name</code>).
            </Step>
            <Step n={5}>All members with publish permission can add models to the organization.</Step>
          </ol>
        </GuideCard>

        {/* More links */}
        <div className="rounded-xl border border-border/40 bg-card/30 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="font-semibold mb-1">Need more detail?</p>
            <p className="text-sm text-muted-foreground">The full API reference, IPFS details, and AI agent guide are in the documentation.</p>
          </div>
          <Link href="/docs">
            <button className="shrink-0 px-5 py-2 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm font-medium hover:bg-primary/15 transition-colors">
              View Full Docs →
            </button>
          </Link>
        </div>

      </div>
    </div>
  );
}
