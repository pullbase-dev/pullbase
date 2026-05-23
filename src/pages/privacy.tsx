import { Lock } from "lucide-react";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold mb-3 pb-2 border-b border-border/40">{title}</h2>
      {children}
    </section>
  );
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="text-muted-foreground leading-relaxed mb-3 text-sm">{children}</p>;
}
function Li({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 text-sm text-muted-foreground mb-2">
      <span className="w-1.5 h-1.5 rounded-full bg-primary/60 mt-1.5 shrink-0" />{children}
    </li>
  );
}

export default function Privacy() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <Lock className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">Legal</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Privacy Policy</h1>
          <p className="text-muted-foreground text-sm">Effective: May 2026 · PullBase Open Source Project</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">

        <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-10">
          <p className="text-sm leading-relaxed">
            <strong>Summary:</strong> PullBase collects minimal data. Your wallet address is public by design.
            We store model metadata in our database to power search and discovery. We do not sell data,
            run ads, or collect personal information beyond what is necessary to operate the platform.
          </p>
        </div>

        <Section title="1. Who we are">
          <P>
            PullBase is an open-source project providing a decentralized AI model and dataset registry.
            References to "PullBase", "we", "us", or "our" in this policy refer to the PullBase open-source project
            and its maintainers.
          </P>
        </Section>

        <Section title="2. Data we collect">
          <h3 className="font-semibold text-sm mb-2">2.1 Wallet address</h3>
          <P>
            When you connect a wallet and publish a model, your Ethereum wallet address is stored as your
            user identifier. Wallet addresses are public by nature — they appear on-chain, in model listings,
            and on your public profile page.
          </P>
          <h3 className="font-semibold text-sm mb-2">2.2 Model and dataset metadata</h3>
          <P>
            When you publish a model or dataset, the following information is stored in our PostgreSQL database
            and indexed for search:
          </P>
          <ul className="mb-4">
            {["Model name, slug, description, and README", "Task type, framework, and license", "Parameter count and tags", "IPFS CID(s)", "On-chain data: txHash, tokenId, chainId (if minted)", "Download and star counts"].map((item) => <Li key={item}>{item}</Li>)}
          </ul>
          <h3 className="font-semibold text-sm mb-2">2.3 Username and display name</h3>
          <P>
            When you connect your wallet, you may optionally set a username and display name. These are stored
            alongside your wallet address and displayed publicly on your profile and model pages.
          </P>
          <h3 className="font-semibold text-sm mb-2">2.4 Server logs</h3>
          <P>
            Our API server logs standard HTTP request metadata (method, path, status code, response time).
            Logs do not contain request bodies or wallet private keys. Logs are retained for a maximum of 30 days.
          </P>
        </Section>

        <Section title="3. Data we do NOT collect">
          <ul>
            {[
              "Private keys or seed phrases (we never have access to these)",
              "Email addresses or phone numbers",
              "Browser cookies for tracking or advertising",
              "Precise location data",
              "Any data sold to third parties",
            ].map((item) => <Li key={item}>{item}</Li>)}
          </ul>
        </Section>

        <Section title="4. How we use data">
          <ul>
            {[
              "To display your published models and profile publicly on PullBase",
              "To power search, filtering, and discovery across the platform",
              "To maintain download and star counts",
              "To verify on-chain ownership when a model is minted",
              "To operate and debug the API server",
            ].map((item) => <Li key={item}>{item}</Li>)}
          </ul>
        </Section>

        <Section title="5. Third-party services">
          <P>PullBase uses the following third-party services that may process data:</P>
          <ul>
            <Li><strong>Pinata</strong> — receives model file data and metadata for IPFS pinning. See <a href="https://pinata.cloud/privacy" target="_blank" rel="noreferrer" className="text-primary hover:underline">Pinata's privacy policy</a>.</Li>
            <Li><strong>Base L2 (on-chain)</strong> — on-chain transactions are publicly recorded on the Base blockchain. Transaction hashes, wallet addresses, and IPFS CIDs stored on-chain are public and permanent.</Li>
            <Li><strong>RainbowKit / WalletConnect</strong> — manages wallet connections. See <a href="https://walletconnect.com/privacy" target="_blank" rel="noreferrer" className="text-primary hover:underline">WalletConnect's privacy policy</a>.</Li>
          </ul>
        </Section>

        <Section title="6. Data retention">
          <P>
            Model and user records in our database are retained indefinitely to preserve the discoverability of
            published models. IPFS-pinned content is retained as long as the pin exists with Pinata.
            On-chain data is permanent by nature.
          </P>
          <P>
            To request deletion of your metadata from our database, contact us at{" "}
            <a href="mailto:privacy@pullbase.io" className="text-primary hover:underline font-mono">privacy@pullbase.io</a>.
            Note that on-chain records and IPFS-pinned content cannot be deleted due to the immutable nature of those systems.
          </P>
        </Section>

        <Section title="7. Your rights">
          <P>Depending on your jurisdiction, you may have the right to:</P>
          <ul>
            {[
              "Access the data we hold about your wallet address",
              "Request correction of inaccurate metadata",
              "Request deletion of your off-chain records (model metadata, username)",
              "Object to processing (note: on-chain and IPFS data cannot be modified or removed)",
            ].map((item) => <Li key={item}>{item}</Li>)}
          </ul>
          <P>To exercise any of these rights, contact <a href="mailto:privacy@pullbase.io" className="text-primary hover:underline font-mono">privacy@pullbase.io</a>.</P>
        </Section>

        <Section title="8. Changes to this policy">
          <P>
            We may update this Privacy Policy from time to time. Changes will be reflected by an updated
            "Effective" date at the top of this page. Continued use of PullBase after a policy change
            constitutes acceptance of the updated terms.
          </P>
        </Section>

        <Section title="9. Contact">
          <P>
            For privacy-related questions or requests, contact{" "}
            <a href="mailto:privacy@pullbase.io" className="text-primary hover:underline font-mono">privacy@pullbase.io</a>.
          </P>
        </Section>

      </div>
    </div>
  );
}
