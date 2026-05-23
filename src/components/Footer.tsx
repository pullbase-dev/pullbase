import { Link } from "wouter";
import { Github, Twitter, ExternalLink } from "lucide-react";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "AI Agents",       href: "/agents",          internal: true },
      { label: "Explore",         href: "/explore",         internal: true },
      { label: "Models",          href: "/models",          internal: true },
      { label: "Datasets",        href: "/datasets",        internal: true },
      { label: "Organizations",   href: "/organizations",   internal: true },
      { label: "Search",          href: "/search",          internal: true },
      { label: "Publish Model",   href: "/publish",         internal: true },
      { label: "Publish Dataset", href: "/publish-dataset", internal: true },
      { label: "Dashboard",       href: "/dashboard",       internal: true },
    ],
  },
  {
    title: "Developers",
    links: [
      { label: "Documentation", href: "/docs",          internal: true },
      { label: "API Reference", href: "/docs", internal: true },
      { label: "Whitepaper",    href: "/whitepaper",    internal: true },
      { label: "IPFS Storage",  href: "/ipfs",   internal: true },
      { label: "How-to Guide",  href: "/howto",  internal: true },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "GitHub",      href: "https://github.com/pullbase-dev", internal: false },
      { label: "X / Twitter", href: "https://x.com/Pullbase_net",     internal: false },
      { label: "Discord",     href: "https://discord.gg/pullbase",  internal: false },
      { label: "FAQ",         href: "/faq",                         internal: true },
      { label: "About",       href: "/about",                       internal: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Security",       href: "/security", internal: true },
      { label: "Privacy Policy", href: "/privacy",  internal: true },
      { label: "Terms of Use",   href: "/terms",    internal: true },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">

        {/* Top grid */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-8 mb-12">

          {/* Brand column */}
          <div className="col-span-2 sm:col-span-2 md:col-span-1 flex flex-col gap-4">
            <Link href="/" className="flex items-center gap-2.5">
              <img src="/logo.png" alt="PullBase" className="h-8 w-auto" />
              <span className="font-bold text-sm tracking-widest text-primary">PULLBASE</span>
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-[200px]">
              The open-source AI model hub. Discover, share, and collaborate on AI — stored permanently on IPFS.
            </p>
            <div className="flex items-center gap-3 mt-1">
              <a
                href="https://github.com/pullbase-dev"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://x.com/Pullbase_net"
                target="_blank"
                rel="noreferrer"
                aria-label="X / Twitter"
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Link columns */}
          {COLUMNS.map((col) => (
            <div key={col.title} className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground/70">
                {col.title}
              </span>
              <ul className="flex flex-col gap-2">
                {col.links.map((link) => (
                  <li key={link.label}>
                    {link.internal ? (
                      <Link
                        href={link.href}
                        className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"
                      >
                        {link.label}
                      </Link>
                    ) : (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group"
                      >
                        {link.label}
                        <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-60 transition-opacity" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-border/30 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} PullBase. All rights reserved.
          </span>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground/60">
            <span>Powered by</span>
            <a
              href="https://ipfs.io"
              target="_blank"
              rel="noreferrer"
              className="text-primary hover:underline font-medium"
            >
              IPFS
            </a>
            <span>·</span>
            <span>Open Source</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
