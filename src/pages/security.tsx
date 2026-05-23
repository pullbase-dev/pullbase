import { Shield, AlertCircle, Lock, Eye, ExternalLink } from "lucide-react";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="text-xl font-bold mb-4 pb-2 border-b border-border/40">{title}</h2>
      {children}
    </section>
  );
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground leading-relaxed mb-3 text-sm">{children}</p>;
}

export default function Security() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">Security</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Security at PullBase</h1>
          <p className="text-muted-foreground text-sm">Last updated: May 2026</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">

        {/* Overview cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {[
            { icon: <Lock className="w-5 h-5 text-primary" />, t: "Content-Addressed", b: "IPFS CIDs are SHA-256 hashes. Content cannot be silently modified." },
            { icon: <Shield className="w-5 h-5 text-primary" />, t: "Non-Custodial", b: "PullBase never holds private keys. Wallets sign messages locally." },
            { icon: <Eye className="w-5 h-5 text-primary" />, t: "Open Source", b: "All code is public. Anyone can audit the smart contracts and API." },
          ].map(({ icon, t, b }) => (
            <div key={t} className="rounded-xl border border-border/40 bg-card/30 p-5">
              <div className="mb-3">{icon}</div>
              <h3 className="font-semibold text-sm mb-1">{t}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{b}</p>
            </div>
          ))}
        </div>

        {/* Security layers diagram */}
        <div className="rounded-2xl border border-border/40 bg-card/20 px-4 pt-4 pb-2 mb-8 overflow-x-auto">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">Security Layers</p>
          <svg viewBox="0 0 700 176" className="w-full h-auto block min-w-[420px]" aria-label="PullBase security layers diagram">
            <defs>
              <marker id="arr-sec" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                <polygon points="0 0, 8 3.5, 0 7" fill="#4f63ff" opacity="0.75" />
              </marker>
            </defs>
            {/* Row labels */}
            <text x="4" y="42" textAnchor="start" dominantBaseline="middle" fill="#6b7a99" fontSize="9" fontFamily="ui-monospace,monospace" fontWeight="700" letterSpacing="1">CONTENT</text>
            <text x="4" y="130" textAnchor="start" dominantBaseline="middle" fill="#6b7a99" fontSize="9" fontFamily="ui-monospace,monospace" fontWeight="700" letterSpacing="1">API</text>
            {/* Divider */}
            <line x1="60" y1="88" x2="696" y2="88" stroke="#2a3456" strokeWidth="1" />
            {/* ROW 1 — Content integrity chain */}
            {/* Box 1a: Model File */}
            <rect x="62" y="12" width="170" height="54" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
            <text x="147" y="32" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Model File</text>
            <text x="147" y="52" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">any format · any size</text>
            <line x1="232" y1="39" x2="257" y2="39" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-sec)" />
            {/* Box 1b: IPFS CID */}
            <rect x="260" y="12" width="176" height="54" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="348" y="32" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">IPFS CID Hash</text>
            <text x="348" y="52" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">sha2-256 · tamper-proof</text>
            <line x1="436" y1="39" x2="461" y2="39" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-sec)" />
            {/* Box 1c: ModelRegistry */}
            <rect x="464" y="12" width="228" height="54" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="578" y="32" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">ModelRegistry (Base)</text>
            <text x="578" y="52" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">on-chain · immutable · ERC-721</text>
            {/* ROW 2 — API security chain */}
            {/* Box 2a: API Request */}
            <rect x="62" y="100" width="170" height="54" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
            <text x="147" y="120" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">API Request</text>
            <text x="147" y="140" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">JSON body · multipart</text>
            <line x1="232" y1="127" x2="257" y2="127" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-sec)" />
            {/* Box 2b: Zod Validation */}
            <rect x="260" y="100" width="176" height="54" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="348" y="120" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Zod Validation</text>
            <text x="348" y="140" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">schema · type-safe · reject bad input</text>
            <line x1="436" y1="127" x2="461" y2="127" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.6" markerEnd="url(#arr-sec)" />
            {/* Box 2c: Drizzle → PostgreSQL */}
            <rect x="464" y="100" width="228" height="54" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
            <text x="578" y="120" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Drizzle ORM</text>
            <text x="578" y="140" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">parameterized queries · no SQL injection</text>
          </svg>
        </div>

        <Section title="IPFS & Content Integrity">
          <P>
            All model metadata and files are stored on IPFS using content addressing. A Content Identifier (CID)
            is a cryptographic hash of the content it references. This means:
          </P>
          <ul className="space-y-2 mb-4">
            {[
              "The same content always produces the same CID — retrieval is deterministic.",
              "Any modification to the content produces a different CID — silent tampering is impossible.",
              "Content can be retrieved from any IPFS node that holds it, not just PullBase's servers.",
              "On-chain tokenURI binding (via ModelRegistry) ties a CID to a Base transaction — creating an immutable chain of custody.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 shrink-0" />{item}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Smart Contract Security">
          <P>
            The <code className="font-mono text-xs bg-card/60 px-1 py-0.5 rounded">ModelRegistry</code> contract is
            intentionally minimal — it extends OpenZeppelin's audited ERC-721 implementation with no additional
            admin functions, no upgradeability, and no fee mechanism.
          </P>
          <P>
            Key properties of the contract:
          </P>
          <ul className="space-y-2 mb-4">
            {[
              "No owner / admin key — no one can pause, upgrade, or drain the contract.",
              "tokenURI is set immutably at mint time and cannot be changed.",
              "Uses _requireOwned (OpenZeppelin v5) for safe ownership checks.",
              "No external calls in mint() — reentrancy risk is minimal.",
              "Source code is public and verifiable on BaseScan after deployment.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 shrink-0" />{item}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Wallet & Key Management">
          <P>
            PullBase is a non-custodial platform. We never store, transmit, or have access to your private keys.
            Wallet connections are handled entirely by RainbowKit and wagmi — both open-source libraries with
            large security audit histories.
          </P>
          <P>
            When you publish a model, you sign a transaction with your wallet locally. PullBase's API only
            receives your wallet address (a public identifier) — never any credential that could be used to
            move funds.
          </P>
        </Section>

        <Section title="API Security">
          <ul className="space-y-2 mb-4">
            {[
              "All API inputs are validated with Zod schemas before processing.",
              "File uploads are processed in a temporary directory and deleted immediately after IPFS pinning.",
              "On-chain data submitted via PATCH /models/:id/onchain is verified against the Base RPC before being stored.",
              "SQL queries use Drizzle ORM's parameterized query builder — no raw string interpolation.",
              "No authentication tokens are issued — read endpoints are public, write endpoints require a valid wallet address in the request body.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm text-muted-foreground">
                <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 shrink-0" />{item}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Responsible Disclosure">
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-6 mb-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-sm text-amber-300 mb-2">Found a vulnerability?</h3>
                <P>
                  If you discover a security issue in PullBase — the web app, API, or smart contract — please report it
                  responsibly. Do not open a public GitHub issue for security vulnerabilities.
                </P>
                <p className="text-sm text-muted-foreground">
                  Contact us at{" "}
                  <a href="mailto:security@pullbase.io" className="text-primary hover:underline font-mono">
                    security@pullbase.io
                  </a>{" "}
                  with a clear description and reproduction steps. We aim to acknowledge all reports within 48 hours.
                </p>
              </div>
            </div>
          </div>
          <P>
            We recognize and thank all security researchers who responsibly disclose issues. Critical vulnerabilities
            in the smart contract or API will be acknowledged in our public changelog.
          </P>
        </Section>

        <Section title="Third-Party Dependencies">
          <P>
            PullBase relies on the following third-party services for core functionality:
          </P>
          <div className="rounded-xl border border-border/40 bg-card/30 overflow-hidden">
            {[
              { name: "Pinata", role: "IPFS pinning service", link: "https://pinata.cloud" },
              { name: "Base (OP Stack L2)", role: "On-chain ownership transactions", link: "https://base.org" },
              { name: "OpenZeppelin Contracts v5", role: "ERC-721 base contract", link: "https://openzeppelin.com/contracts" },
              { name: "RainbowKit / wagmi", role: "Wallet connection", link: "https://rainbowkit.com" },
            ].map(({ name, role, link }) => (
              <div key={name} className="flex items-center justify-between px-5 py-3.5 border-b border-border/30 last:border-0">
                <div>
                  <p className="text-sm font-medium">{name}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
                <a href={link} target="_blank" rel="noreferrer" className="text-primary hover:underline text-xs flex items-center gap-1">
                  Visit <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>
        </Section>

      </div>
    </div>
  );
}
