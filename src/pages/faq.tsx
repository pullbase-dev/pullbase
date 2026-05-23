import { useState } from "react";
import { ChevronDown, HelpCircle } from "lucide-react";
import { Link } from "wouter";

const FAQS = [
  {
    category: "General",
    items: [
      {
        q: "What is PullBase?",
        a: "PullBase is a decentralized, open-source AI model and dataset hub. Think of it as a community-owned alternative to centralized model repositories. All content is stored permanently on IPFS, and ownership can optionally be proven on Base L2 via an ERC-721 token.",
      },
      {
        q: "Is PullBase free to use?",
        a: "Yes — completely free. Browsing, downloading, and publishing models is free. The only cost involved is the gas fee on Base if you choose to mint an ownership token (typically fractions of a cent).",
      },
      {
        q: "Do I need a wallet to use PullBase?",
        a: "A wallet is required to publish models or datasets. Browsing, searching, and downloading models is fully open — no wallet or account needed.",
      },
      {
        q: "What makes PullBase different from centralized AI hubs?",
        a: "Three things: (1) No central server — models live on IPFS and cannot be taken down. (2) No gatekeepers — anyone with a wallet can publish. (3) Verifiable ownership — minting an ERC-721 token creates an immutable, on-chain record of authorship.",
      },
    ],
  },
  {
    category: "Publishing Models",
    items: [
      {
        q: "How do I publish a model?",
        a: "Connect your wallet, navigate to Publish, fill in your model's metadata (name, task, framework, license), optionally upload model weights, click Publish to IPFS, and optionally mint an ownership token. The whole process takes under 2 minutes.",
      },
      {
        q: "What file types can I upload?",
        a: "Any file — .pt, .safetensors, .onnx, .bin, .pkl, .h5, .zip, or any other format. Files up to 200 MB can be uploaded directly through the UI. Larger models can be pinned directly via the Pinata API or the PullBase CLI.",
      },
      {
        q: "What happens if I forget to upload model weights?",
        a: "That's fine. Many models on PullBase are published with metadata and a README only — the weights may be too large or hosted elsewhere. You can still link to external weight sources in your README.",
      },
      {
        q: "Can I update or delete a published model?",
        a: "IPFS content is immutable by design — a CID always resolves to the same content. To 'update' a model, publish a new version with updated metadata. The old CID remains accessible on IPFS indefinitely.",
      },
      {
        q: "What is the on-chain mint and do I need it?",
        a: "Minting creates an ERC-721 token on Base that permanently links your wallet address to the model's IPFS CID. It's completely optional — your model is fully published and discoverable on PullBase without it. Minting is for those who want a cryptographic, chain-verified proof of authorship.",
      },
    ],
  },
  {
    category: "IPFS & Storage",
    items: [
      {
        q: "Will my model be available forever?",
        a: "Models are pinned to IPFS via Pinata, which keeps them available as long as the pin exists. IPFS content addressing means the same data can always be retrieved by CID from any node that has it — including your own IPFS node.",
      },
      {
        q: "How do I download a model directly from IPFS?",
        a: "Use any public IPFS gateway: https://ipfs.io/ipfs/<CID>. You can also use Cloudflare's gateway (https://cloudflare-ipfs.com/ipfs/<CID>) or run a local IPFS node for maximum speed and privacy.",
      },
      {
        q: "Is there a size limit?",
        a: "The UI upload limit is 200 MB per file. For larger models, use the PullBase CLI or the /api/models/pin endpoint directly with your own Pinata JWT.",
      },
    ],
  },
  {
    category: "Wallets & Identity",
    items: [
      {
        q: "Which wallets are supported?",
        a: "PullBase uses RainbowKit — it supports MetaMask, Coinbase Wallet, WalletConnect, Rainbow, and most other popular wallets.",
      },
      {
        q: "Is my wallet address public?",
        a: "Your wallet address is stored as your identifier and displayed on your profile and published models. This is standard Web3 behavior — wallet addresses are public by nature.",
      },
      {
        q: "Can I change my username?",
        a: "Usernames are auto-generated from your wallet address on first connect. You can update your username via the profile page or by re-connecting your wallet. Your wallet address remains your primary identifier.",
      },
    ],
  },
  {
    category: "Organizations",
    items: [
      {
        q: "What is an organization?",
        a: "Organizations are collaborative accounts. Members can publish models and datasets under a shared organization name, similar to GitHub organizations.",
      },
      {
        q: "How do I create an organization?",
        a: "Organization creation is coming in Q3 2026. Currently you can browse existing organizations and their published models at /organizations.",
      },
    ],
  },
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border/30 last:border-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-start justify-between gap-4 py-4 text-left group"
      >
        <span className="text-sm font-medium group-hover:text-primary transition-colors">{q}</span>
        <ChevronDown className={`w-4 h-4 text-muted-foreground shrink-0 mt-0.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="pb-5 pr-8">
          <p className="text-sm text-muted-foreground leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function FAQ() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-3xl mx-auto px-4 py-12 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <HelpCircle className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">FAQ</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Frequently Asked Questions</h1>
          <p className="text-muted-foreground">
            Can't find your answer here? Browse the{" "}
            <Link href="/docs" className="text-primary hover:underline">documentation</Link>{" "}
            or reach out on Discord.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12 space-y-10">
        {FAQS.map(({ category, items }) => (
          <section key={category}>
            <h2 className="text-xs font-bold uppercase tracking-widest text-primary mb-4">{category}</h2>
            <div className="rounded-xl border border-border/40 bg-card/30 px-6 divide-y divide-border/30">
              {items.map((item) => (
                <FAQItem key={item.q} {...item} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
