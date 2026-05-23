import { Link } from "wouter";
import { Database, Shield, Globe, Zap, Copy, CheckCheck, ExternalLink } from "lucide-react";
import { useState } from "react";

function CodeBlock({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  function copy() {
    navigator.clipboard.writeText(children.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className="relative group mb-4">
      <pre className="bg-background border border-border/40 rounded-lg p-4 font-mono text-xs text-muted-foreground overflow-x-auto leading-relaxed">
        <code>{children}</code>
      </pre>
      <button
        onClick={copy}
        className="absolute top-2.5 right-2.5 p-1.5 rounded bg-card/80 border border-border/40 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-all"
      >
        {copied ? <CheckCheck className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mb-14 scroll-mt-24">
      <h2 className="text-xl font-bold mb-4 pb-2 border-b border-border/40">{title}</h2>
      {children}
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-sm text-muted-foreground leading-relaxed mb-3">{children}</p>;
}

const GATEWAYS = [
  { name: "IPFS.io",      url: "https://ipfs.io/ipfs/",             operator: "Protocol Labs",  speed: "Global" },
  { name: "Cloudflare",   url: "https://cloudflare-ipfs.com/ipfs/", operator: "Cloudflare",     speed: "Fast globally" },
  { name: "Pinata",       url: "https://gateway.pinata.cloud/ipfs/", operator: "Pinata",        speed: "Fast (PullBase default)" },
  { name: "dweb.link",    url: "https://dweb.link/ipfs/",           operator: "Protocol Labs",  speed: "Global" },
  { name: "Local node",   url: "http://localhost:8080/ipfs/",       operator: "Your machine",   speed: "Fastest" },
];

export default function IPFSPage() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <Database className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">IPFS & Storage</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">How PullBase uses IPFS</h1>
          <p className="text-muted-foreground max-w-2xl">
            Every model and dataset published on PullBase is stored on IPFS — a decentralized,
            content-addressed storage network. Here's what that means for you.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">

        {/* Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          {[
            { icon: <Shield className="w-5 h-5 text-primary" />, t: "Tamper-proof",    b: "A CID is a hash of the content. Changing even 1 byte produces a different CID." },
            { icon: <Globe  className="w-5 h-5 text-primary" />, t: "Decentralized",   b: "No single server owns the data. Retrieve it from any IPFS node worldwide." },
            { icon: <Zap    className="w-5 h-5 text-primary" />, t: "Permanent",       b: "Content pinned to IPFS cannot be silently deleted by PullBase or anyone else." },
            { icon: <Database className="w-5 h-5 text-primary" />, t: "Content-addressed", b: "Same file = same CID. You can verify integrity without trusting us." },
          ].map(({ icon, t, b }) => (
            <div key={t} className="rounded-xl border border-border/40 bg-card/30 p-5">
              <div className="mb-3">{icon}</div>
              <h3 className="font-semibold text-sm mb-1">{t}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{b}</p>
            </div>
          ))}
        </div>

        {/* What is IPFS */}
        {/* IPFS Content Flow Diagram */}
        <div className="rounded-2xl border border-border/40 bg-card/20 px-4 pt-4 pb-2 mb-14 overflow-x-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">Content Flow</p>
          <svg viewBox="0 0 700 148" className="w-full h-auto block min-w-[420px]" aria-label="IPFS content flow diagram">
            <defs>
              <marker id="arr-ipfs" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <polygon points="0 0, 8 3.5, 0 7" fill="#4f63ff" opacity="0.75" />
              </marker>
            </defs>
            {/* Box 1 — Your File */}
            <rect x="8" y="20" width="148" height="60" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
            <text x="82" y="44" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Your Model</text>
            <text x="82" y="62" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">file or metadata</text>
            {/* Arrow 1→2 */}
            <line x1="156" y1="50" x2="182" y2="50" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-ipfs)" />
            {/* Box 2 — PullBase */}
            <rect x="185" y="20" width="148" height="60" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="259" y="44" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">PullBase API</text>
            <text x="259" y="62" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">POST /models/pin</text>
            {/* Arrow 2→3 */}
            <line x1="333" y1="50" x2="359" y2="50" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-ipfs)" />
            {/* Box 3 — Pinata */}
            <rect x="362" y="20" width="148" height="60" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="436" y="44" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Pinata</text>
            <text x="436" y="62" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">pins to IPFS network</text>
            {/* Arrow 3→4 */}
            <line x1="510" y1="50" x2="536" y2="50" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-ipfs)" />
            {/* Box 4 — CID */}
            <rect x="539" y="20" width="153" height="60" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
            <text x="615" y="40" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">CID returned</text>
            <text x="615" y="58" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">bafyrei...</text>
            {/* Return arrow — CID back to user */}
            <line x1="615" y1="80" x2="615" y2="112" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.35" />
            <line x1="82" y1="112" x2="615" y2="112" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.35" />
            <line x1="82" y1="80" x2="82" y2="112" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.35" markerEnd="url(#arr-ipfs)" />
            <text x="350" y="128" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">retrieve via any IPFS gateway using CID</text>
          </svg>
        </div>

        <Section id="what-is-ipfs" title="What is IPFS?">
          <P>
            IPFS (InterPlanetary File System) is a peer-to-peer protocol for storing and sharing data.
            Unlike HTTP — where a URL points to a location (a server) — IPFS uses Content Identifiers (CIDs)
            that point to the content itself, identified by its cryptographic hash.
          </P>
          <P>
            This means: if you have the CID, you can retrieve the exact content from <em>any</em> node
            on the IPFS network that holds it — not just PullBase's servers. The content is always the same,
            and you can verify it hasn't been tampered with.
          </P>
          <div className="rounded-xl border border-border/40 bg-card/30 p-5 mb-4">
            <p className="text-xs text-muted-foreground mb-2 font-semibold uppercase tracking-widest">HTTP vs IPFS</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-semibold text-red-400 mb-2">HTTP (location-addressed)</p>
                <ul className="space-y-1.5 text-muted-foreground">
                  <li className="flex gap-2"><span className="text-red-400">✗</span> URL points to a server</li>
                  <li className="flex gap-2"><span className="text-red-400">✗</span> Server can go down, be censored, or change the content</li>
                  <li className="flex gap-2"><span className="text-red-400">✗</span> You trust the server to give you what it says</li>
                </ul>
              </div>
              <div>
                <p className="font-semibold text-emerald-400 mb-2">IPFS (content-addressed)</p>
                <ul className="space-y-1.5 text-muted-foreground">
                  <li className="flex gap-2"><span className="text-emerald-400">✓</span> CID is the hash of the actual content</li>
                  <li className="flex gap-2"><span className="text-emerald-400">✓</span> Any node can serve it — no single point of failure</li>
                  <li className="flex gap-2"><span className="text-emerald-400">✓</span> Content is self-verifying — hash must match</li>
                </ul>
              </div>
            </div>
          </div>
        </Section>

        {/* CIDs */}
        <Section id="cids" title="Content Identifiers (CIDs)">
          <P>
            A CID (Content Identifier) is a unique fingerprint for a piece of data. PullBase displays the CID
            for every model and dataset on its detail page. You can use this CID to retrieve the content
            from any IPFS gateway — forever, regardless of whether PullBase's servers are online.
          </P>
          <p className="text-xs text-muted-foreground mb-2">Example CID (CIDv1, base32):</p>
          <CodeBlock>{`bafyreigj7ons3lo34tlbtgtgtisf5pqglqe7xzr7c5xgiwdknozqkvykle`}</CodeBlock>
          <P>
            CIDv1 (the format PullBase uses) encodes: the hash function used (sha2-256),
            the content type (dag-pb for files), and the hash itself — all in a compact base32 string.
          </P>
        </Section>

        {/* How PullBase uses IPFS */}
        <Section id="how-pullbase-uses-ipfs" title="How PullBase uses IPFS">
          <P>
            When you publish a model or dataset on PullBase, here's what happens:
          </P>
          <ol className="space-y-4 mb-6">
            {[
              { n: "1", t: "Metadata is assembled", d: "PullBase creates a JSON object with all your model's fields: name, task, framework, license, tags, ownerAddress, readme, and a reference to any uploaded file CID." },
              { n: "2", t: "Pinned to IPFS via Pinata", d: "The metadata JSON is sent to Pinata's pinning API. Pinata pins it to the IPFS network and returns a CID. Pinning ensures the content stays available as long as the pin exists." },
              { n: "3", t: "CID stored in PullBase database", d: "The CID is saved with your model record in PostgreSQL. This powers search and discovery on the platform." },
              { n: "4", t: "(Optional) CID anchored on-chain", d: "If you mint an ownership token, the CID is written into the ModelRegistry ERC-721 contract on Base L2 as the token's URI (ipfs://<CID>). This is a permanent, on-chain record of authorship." },
            ].map(({ n, t, d }) => (
              <li key={n} className="flex gap-4">
                <span className="shrink-0 w-7 h-7 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-bold flex items-center justify-center">{n}</span>
                <div>
                  <p className="font-semibold text-sm mb-1">{t}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        {/* Retrieve from IPFS */}
        <Section id="retrieve" title="Retrieving models from IPFS">
          <P>
            You don't need PullBase to access a published model — only the CID. Any of these methods work:
          </P>

          <h3 className="font-semibold text-sm mb-2">Via public gateway (no install needed)</h3>
          <CodeBlock>{`# Replace <CID> with the model's CID shown on its page
https://ipfs.io/ipfs/<CID>
https://cloudflare-ipfs.com/ipfs/<CID>
https://gateway.pinata.cloud/ipfs/<CID>`}</CodeBlock>

          <h3 className="font-semibold text-sm mb-2">Via IPFS CLI (local node)</h3>
          <CodeBlock>{`# Install IPFS Desktop or CLI: https://docs.ipfs.tech/install/
ipfs get <CID>
# or
ipfs cat <CID> > model-metadata.json`}</CodeBlock>

          <h3 className="font-semibold text-sm mb-2">Via curl (quickest)</h3>
          <CodeBlock>{`curl -L https://ipfs.io/ipfs/<CID> -o model-metadata.json`}</CodeBlock>

          {/* Gateway table */}
          <h3 className="font-semibold text-sm mb-3">Public IPFS Gateways</h3>
          <div className="rounded-xl border border-border/40 bg-card/30 overflow-hidden mb-4">
            <div className="grid grid-cols-3 px-5 py-2 border-b border-border/40 text-xs font-semibold text-muted-foreground uppercase tracking-widest">
              <span>Gateway</span>
              <span>Operator</span>
              <span>Notes</span>
            </div>
            {GATEWAYS.map(({ name, url, operator, speed }) => (
              <div key={name} className="grid grid-cols-3 px-5 py-3 border-b border-border/30 last:border-0 text-sm items-center">
                <a href={name === "Local node" ? "#retrieve" : url} target={name === "Local node" ? undefined : "_blank"} rel="noreferrer"
                  className="text-primary hover:underline flex items-center gap-1 text-xs font-mono">
                  {name}{name !== "Local node" && <ExternalLink className="w-3 h-3 opacity-60" />}
                </a>
                <span className="text-xs text-muted-foreground">{operator}</span>
                <span className="text-xs text-muted-foreground">{speed}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Verify integrity */}
        <Section id="verify" title="Verifying content integrity">
          <P>
            Because CIDs are hashes, you can verify that a file you downloaded matches the CID on PullBase
            — without trusting us at all.
          </P>
          <CodeBlock>{`# Install ipfs CLI, then:
ipfs add --only-hash --cid-version 1 my-model-weights.safetensors
# Output: added bafyrei... my-model-weights.safetensors
# Compare this CID to the one shown on the model's page — they must match.`}</CodeBlock>
          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
            <p className="text-xs text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Why this matters:</strong> If someone distributes a tampered model file
              but claims it has a specific CID, the hash won't match — you'll know instantly the file has been modified.
              This is the core security property of content addressing.
            </p>
          </div>
        </Section>

        {/* Permanence */}
        <Section id="permanence" title="Permanence and pinning">
          <P>
            IPFS content doesn't stay available automatically — it needs to be "pinned" by at least one node.
            PullBase pins all published content via Pinata. This means:
          </P>
          <ul className="space-y-2 mb-4">
            {[
              "Content stays available as long as PullBase's Pinata pin exists.",
              "If you want a personal backup, you can pin any CID to your own Pinata account or local IPFS node.",
              "On-chain CID bindings in ModelRegistry are permanent regardless of pinning — the record of authorship is on Base forever.",
              "Anyone who has downloaded the content can re-seed it on the IPFS network — increasing resilience.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 shrink-0" />{item}
              </li>
            ))}
          </ul>
          <P>
            Want to self-pin a model? You'll need a Pinata account (free tier available) or a local IPFS node.
          </P>
          <CodeBlock>{`# Pin via Pinata API (replace YOUR_JWT and CID)
curl -X POST https://api.pinata.cloud/pinning/pinByHash \\
  -H "Authorization: Bearer YOUR_JWT" \\
  -H "Content-Type: application/json" \\
  -d '{"hashToPin": "<CID>", "pinataMetadata": {"name": "my-model-backup"}}'`}</CodeBlock>
        </Section>

        {/* CTA */}
        <div className="rounded-2xl border border-primary/20 bg-primary/5 p-8 text-center">
          <h2 className="text-xl font-bold mb-2">Ready to publish?</h2>
          <p className="text-muted-foreground text-sm mb-5">
            Publish your model to IPFS in under 2 minutes. Connect your wallet and get started.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/publish">
              <button className="px-6 py-2.5 rounded-lg bg-primary text-black text-sm font-semibold hover:opacity-90 transition-all">
                Publish a Model
              </button>
            </Link>
            <Link href="/docs">
              <button className="px-6 py-2.5 rounded-lg border border-border/60 bg-card/40 text-sm font-medium hover:bg-muted/50 transition-all">
                Read the Docs
              </button>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
