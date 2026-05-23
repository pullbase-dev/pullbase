import { FileText } from "lucide-react";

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

export default function Terms() {
  return (
    <div className="min-h-screen">
      <div className="border-b border-border/40 bg-card/20">
        <div className="max-w-3xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-3">
            <FileText className="w-6 h-6 text-primary" />
            <span className="text-xs font-bold tracking-widest text-primary uppercase">Legal</span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-3">Terms of Use</h1>
          <p className="text-muted-foreground text-sm">Effective: May 2026 · PullBase Open Source Project</p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-12">

        <div className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-10">
          <p className="text-sm leading-relaxed">
            <strong>Summary:</strong> Use PullBase for legitimate AI research and development. Don't publish content
            that is illegal, harmful, or violates others' rights. You retain ownership of the content you publish.
            PullBase is provided as-is with no warranty.
          </p>
        </div>

        <Section title="1. Acceptance of Terms">
          <P>
            By accessing or using PullBase (the "Platform"), you agree to be bound by these Terms of Use.
            If you do not agree, do not use the Platform. These terms apply to all users, whether browsing,
            downloading, or publishing content.
          </P>
        </Section>

        <Section title="2. Description of Service">
          <P>
            PullBase is an open-source, decentralized AI model and dataset registry. The Platform allows users
            to publish, discover, and download AI models and datasets stored on IPFS, and optionally record
            on-chain ownership on the Base L2 network.
          </P>
        </Section>

        <Section title="3. Your Content">
          <h3 className="font-semibold text-sm mb-2">3.1 Ownership</h3>
          <P>
            You retain full ownership of all models, datasets, and content you publish on PullBase.
            Publishing to PullBase does not transfer any intellectual property rights to us.
          </P>
          <h3 className="font-semibold text-sm mb-2">3.2 License grant</h3>
          <P>
            By publishing content on PullBase, you grant PullBase a non-exclusive, worldwide, royalty-free
            license to store, index, display, and distribute your content through the Platform for the purpose
            of operating the service.
          </P>
          <h3 className="font-semibold text-sm mb-2">3.3 Accuracy of licensing</h3>
          <P>
            You are solely responsible for selecting the correct license for your content. PullBase displays
            the license you specify but does not enforce it. Misrepresenting the license of third-party content
            as your own is a violation of these Terms.
          </P>
        </Section>

        <Section title="4. Prohibited Uses">
          <P>You may not use PullBase to publish or distribute:</P>
          <ul className="mb-4">
            {[
              "Content that infringes the intellectual property rights of any third party",
              "Malware, trojans, or models designed to cause harm when executed",
              "Content that is illegal in your jurisdiction or in the jurisdiction of the servers hosting the Platform",
              "Models or datasets containing private personal data of individuals without consent",
              "Content intended to deceive, defraud, or manipulate users",
              "Spam, automated abuse, or content generated solely to inflate metrics",
            ].map((item) => <Li key={item}>{item}</Li>)}
          </ul>
          <P>
            We reserve the right to remove content that violates these Terms from the PullBase database index.
            Note: content pinned to IPFS and on-chain records cannot be deleted — only the discoverability
            through PullBase can be removed.
          </P>
        </Section>

        <Section title="5. On-Chain Transactions">
          <P>
            When you mint an ownership token, you interact directly with the ModelRegistry smart contract
            on the Base L2 network. These transactions are irreversible and recorded permanently on-chain.
            You are solely responsible for any gas fees incurred. PullBase does not control the Base network
            and cannot reverse or modify on-chain transactions.
          </P>
        </Section>

        <Section title="6. IPFS Content">
          <P>
            Content published to IPFS is content-addressed and may be accessible indefinitely via IPFS gateways.
            You understand that once content is pinned to IPFS, it cannot be reliably removed from the
            decentralized network, even if your record is removed from the PullBase database index.
          </P>
        </Section>

        <Section title="7. Disclaimer of Warranties">
          <P>
            PullBase is provided "as is" without warranties of any kind, express or implied. We do not warrant
            that the Platform will be uninterrupted, error-free, or free of harmful components. We make no
            representations about the accuracy, completeness, or fitness for a particular purpose of any content
            published by users.
          </P>
        </Section>

        <Section title="8. Limitation of Liability">
          <P>
            To the maximum extent permitted by law, PullBase and its maintainers shall not be liable for any
            indirect, incidental, special, consequential, or punitive damages arising from your use of the
            Platform — including but not limited to loss of data, loss of profits, or damages resulting from
            content published by other users.
          </P>
        </Section>

        <Section title="9. Indemnification">
          <P>
            You agree to indemnify and hold harmless PullBase and its maintainers from any claims, damages,
            or expenses (including reasonable legal fees) arising from your use of the Platform, your content,
            or your violation of these Terms.
          </P>
        </Section>

        <Section title="10. Changes to Terms">
          <P>
            We may update these Terms from time to time. Continued use of PullBase after a change constitutes
            acceptance of the updated Terms. The "Effective" date at the top of this page reflects the date of
            the most recent revision.
          </P>
        </Section>

        <Section title="11. Contact">
          <P>
            Questions about these Terms? Contact{" "}
            <a href="mailto:legal@pullbase.io" className="text-primary hover:underline font-mono">legal@pullbase.io</a>.
          </P>
        </Section>

      </div>
    </div>
  );
}
