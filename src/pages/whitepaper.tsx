import { FileText, ExternalLink } from "lucide-react";

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="text-2xl font-bold tracking-tight mt-14 mb-4 pb-3 border-b border-border/40 scroll-mt-24">{children}</h2>;
}
function H3({ children }: { children: React.ReactNode }) {
  return <h3 className="text-lg font-semibold mt-8 mb-3">{children}</h3>;
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground leading-relaxed mb-4 text-sm">{children}</p>;
}

export default function Whitepaper() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <FileText className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">Whitepaper</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">PullBase: A Decentralized AI Model Hub</h1>
          <p className="text-muted-foreground mb-6 text-sm">Version 0.1 · May 2026 · Open Source</p>
          <div className="flex items-center gap-3">
            <a
              href="https://github.com/pullbase-dev"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm font-medium hover:bg-primary/15 transition-colors"
            >
              <ExternalLink className="w-4 h-4" /> View on GitHub
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">

        {/* TOC */}
        <div className="rounded-xl border border-border/40 bg-card/30 p-6 mb-12">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Contents</p>
          <ol className="space-y-2 text-sm">
            {["Abstract", "1. The Problem with Centralized AI Hubs", "2. PullBase Architecture", "3. IPFS Storage Layer", "4. On-Chain Ownership (Base L2)", "5. Smart Contracts", "6. Governance & Open Source", "7. Roadmap", "8. Conclusion"].map((t) => (
              <li key={t} className="text-muted-foreground hover:text-primary transition-colors cursor-pointer">{t}</li>
            ))}
          </ol>
        </div>

        {/* Abstract */}
        <section>
          <H2 id="abstract">Abstract</H2>
          <P>
            PullBase is an open-source, decentralized AI model and dataset registry built on IPFS and Base L2.
            It removes the dependence on centralized infrastructure for model hosting while preserving discoverability,
            collaboration, and verifiable ownership. Researchers and developers publish models once — permanently —
            and optionally anchor ownership through an ERC-721 token minted on the Base network.
          </P>
          <P>
            This paper describes the motivation, architecture, smart-contract design, and future roadmap of PullBase.
          </P>
        </section>

        {/* Section 1 */}
        <section>
          <H2 id="problem">1. The Problem with Centralized AI Hubs</H2>
          <H3>1.1 Single Points of Failure</H3>
          <P>
            Centralized model repositories create critical dependencies. A policy change, server outage, or corporate
            acquisition can render entire research pipelines inaccessible overnight. Models that underpin production AI
            systems can be silently modified or deleted without warning.
          </P>
          <H3>1.2 Lack of Verifiable Ownership</H3>
          <P>
            Current hubs rely on usernames and access tokens to attribute model authorship. These are mutable — an
            account can be deleted, renamed, or transferred. There is no cryptographic proof that a given address published
            a specific model at a specific point in time.
          </P>
          <H3>1.3 Gatekeeping</H3>
          <P>
            Centralized platforms can restrict access by geography, political pressure, or commercial interests. Open
            science requires infrastructure that is neutral and permissionless by design.
          </P>
        </section>

        {/* Section 2 */}
        <section>
          <H2 id="architecture">2. PullBase Architecture</H2>
          <P>
            PullBase is composed of three layers: a React/Vite frontend, an Express 5 API server backed by PostgreSQL
            (via Drizzle ORM), and a content layer that delegates storage to IPFS via Pinata. Smart contracts on Base L2
            provide optional on-chain ownership anchors.
          </P>
          <div className="rounded-2xl border border-border/40 bg-card/20 px-4 pt-4 pb-2 mb-6 overflow-x-auto">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50 mb-2">Architecture Overview</p>
            <svg viewBox="0 0 700 234" className="w-full h-auto block min-w-[380px]" aria-label="PullBase architecture diagram">
              <defs>
                <marker id="arr-wp" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
                  <polygon points="0 0, 8 3.5, 0 7" fill="#4f63ff" opacity="0.75" />
                </marker>
              </defs>
              {/* Frontend */}
              <rect x="210" y="8" width="280" height="48" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
              <text x="350" y="26" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Frontend</text>
              <text x="350" y="44" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">React + Vite · wagmi · RainbowKit</text>
              <line x1="350" y1="56" x2="350" y2="92" stroke="#4f63ff" strokeWidth="1.5" strokeOpacity="0.5" markerEnd="url(#arr-wp)" />
              {/* API */}
              <rect x="210" y="96" width="280" height="48" rx="8" fill="#111827" stroke="#4f63ff" strokeWidth="1.5" />
              <text x="350" y="114" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Express 5 API</text>
              <text x="350" y="132" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">OpenAPI spec · Drizzle ORM · Zod validation</text>
              {/* Branch */}
              <line x1="350" y1="144" x2="350" y2="158" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="125" y1="158" x2="575" y2="158" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" />
              <line x1="125" y1="158" x2="125" y2="177" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-wp)" />
              <line x1="350" y1="158" x2="350" y2="177" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-wp)" />
              <line x1="575" y1="158" x2="575" y2="177" stroke="#4f63ff" strokeWidth="1" strokeOpacity="0.4" markerEnd="url(#arr-wp)" />
              {/* PostgreSQL */}
              <rect x="22" y="180" width="206" height="48" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
              <text x="125" y="198" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">PostgreSQL</text>
              <text x="125" y="216" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">structured metadata</text>
              {/* IPFS */}
              <rect x="247" y="180" width="206" height="48" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
              <text x="350" y="198" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">IPFS (Pinata)</text>
              <text x="350" y="216" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">model files · metadata JSON</text>
              {/* Base L2 */}
              <rect x="472" y="180" width="206" height="48" rx="8" fill="#111827" stroke="#2a3456" strokeWidth="1.5" />
              <text x="575" y="198" textAnchor="middle" dominantBaseline="middle" fill="#e2e8f0" fontSize="12" fontFamily="ui-monospace,monospace" fontWeight="600">Base L2</text>
              <text x="575" y="216" textAnchor="middle" dominantBaseline="middle" fill="#6b7a99" fontSize="10" fontFamily="ui-monospace,monospace">ERC-721 ownership tokens</text>
            </svg>
          </div>
          <P>
            The API server is the authoritative source for structured metadata (model name, task, license, download counts).
            IPFS is the authoritative source for content (model weights, metadata JSON). Base L2 is the authoritative source
            for ownership (tokenId → CID binding).
          </P>
        </section>

        {/* Section 3 */}
        <section>
          <H2 id="ipfs">3. IPFS Storage Layer</H2>
          <P>
            When a model is published, PullBase pins a metadata JSON object to IPFS via the Pinata API. This JSON
            contains all structured fields (name, task, license, framework, ownerAddress, tags) plus a reference to
            the model file CID if weights were uploaded.
          </P>
          <P>
            Content addressing guarantees integrity: the CID is the SHA-256 hash of the content. Any modification
            produces a different CID, making silent tampering impossible. Retrieval can happen through any public IPFS
            gateway or a locally-run IPFS node.
          </P>
        </section>

        {/* Section 4 */}
        <section>
          <H2 id="onchain">4. On-Chain Ownership (Base L2)</H2>
          <P>
            PullBase uses Base — an Ethereum L2 built on the OP Stack — for on-chain ownership tokens.
            Base was chosen for its low transaction costs (fractions of a cent), EVM compatibility, and Coinbase's
            commitment to long-term operation.
          </P>
          <P>
            When a publisher chooses to mint, the frontend calls <code className="font-mono text-xs bg-card/60 px-1 py-0.5 rounded">ModelRegistry.mint(cid)</code>. The
            contract issues an ERC-721 token to the caller's address and stores the IPFS CID as the token URI
            (<code className="font-mono text-xs bg-card/60 px-1 py-0.5 rounded">ipfs://&lt;CID&gt;</code>). The API server then verifies the transaction receipt before
            marking the model as on-chain.
          </P>
        </section>

        {/* Section 5 */}
        <section>
          <H2 id="contracts">5. Smart Contracts</H2>
          <P>
            The <code className="font-mono text-xs bg-card/60 px-1 py-0.5 rounded">ModelRegistry</code> contract extends OpenZeppelin's
            ERC-721 implementation. Its surface area is minimal by design — no upgradeability, no admin keys,
            no fees. Anyone can call <code className="font-mono text-xs bg-card/60 px-1 py-0.5 rounded">mint(cid)</code> and receive a token.
            The tokenURI is permanently set at mint time and cannot be changed.
          </P>
          <div className="rounded-xl border border-border/40 bg-card/30 p-5 font-mono text-xs text-muted-foreground mb-6 overflow-x-auto">
            <pre>{`function mint(string calldata cid) external returns (uint256) {
    require(bytes(cid).length > 0, "CID required");
    uint256 tokenId = ++_tokenIdCounter;
    _safeMint(msg.sender, tokenId);
    _modelCIDs[tokenId] = cid;
    _creators[tokenId] = msg.sender;
    emit ModelMinted(tokenId, msg.sender, cid);
    return tokenId;
}`}</pre>
          </div>
        </section>

        {/* Section 6 */}
        <section>
          <H2 id="governance">6. Governance &amp; Open Source</H2>
          <P>
            PullBase is fully open source (MIT license). There are no governance tokens, no protocol fees, and no
            foundation treasury. Development is coordinated via GitHub issues and pull requests. Community members
            can propose and implement changes by opening a PR.
          </P>
        </section>

        {/* Section 7 */}
        <section>
          <H2 id="roadmap">7. Roadmap</H2>
          <div className="space-y-4">
            {[
              { q: "Q2 2026", items: ["ModelRegistry deployed to Base Sepolia testnet", "IPFS pinning via Pinata (dev + prod modes)", "3-step publish flow: metadata → IPFS → mint"] },
              { q: "Q3 2026", items: ["Base mainnet deployment", "Dataset ownership minting", "Organization-level smart contract permissions", "CLI v1.0 (publish, pull, login)"] },
              { q: "Q4 2026", items: ["More autonomous agents going live (fork, review, benchmark)", "Reputation system based on forks and citations", "Multi-chain support (Optimism, Arbitrum)"] },
              { q: "2027",    items: ["Decentralized search index (IPNS / libp2p)", "Compute marketplace integration", "Autonomous agent publishing pipeline"] },
            ].map(({ q, items }) => (
              <div key={q} className="flex gap-4">
                <div className="shrink-0 w-20 text-xs font-bold text-primary pt-1">{q}</div>
                <ul className="space-y-1.5">
                  {items.map((item) => (
                    <li key={item} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Section 8 */}
        <section>
          <H2 id="conclusion">8. Conclusion</H2>
          <P>
            PullBase demonstrates that a production-quality AI model hub can be built without a central authority.
            By combining IPFS content addressing with Base L2 ownership tokens and an open REST API, PullBase
            provides the infrastructure for truly permissionless AI collaboration.
          </P>
          <P>
            The code is open source. The storage is permanent. The ownership is verifiable. The platform is free to use.
          </P>
        </section>

      </div>
    </div>
  );
}
