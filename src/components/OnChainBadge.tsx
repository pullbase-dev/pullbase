import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ExternalLink } from "lucide-react";

export function OnChainBadge({
  cid,
  className,
  compact,
}: {
  cid?: string | null;
  hash?: string | null;
  chainId?: number | null;
  className?: string;
  compact?: boolean;
}) {
  const badgeClass = compact
    ? `border-primary/30 text-primary/80 gap-1 text-[10px] py-0 h-4 ${className}`
    : `border-primary/30 text-primary/80 gap-1.5 ${className}`;

  if (!cid) {
    return (
      <Badge variant="outline" className={badgeClass}>
        <span className="opacity-60">IPFS</span>
      </Badge>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Badge variant="outline" className={`${badgeClass} cursor-help`}>
          <span className="opacity-60">IPFS</span>
        </Badge>
      </TooltipTrigger>
      <TooltipContent className="flex flex-col gap-1.5 p-3 text-xs max-w-xs">
        <div className="font-semibold text-primary mb-0.5">Stored on IPFS</div>
        <div className="flex gap-2 items-start">
          <span className="text-muted-foreground shrink-0">CID:</span>
          <a
            href={`https://ipfs.io/ipfs/${cid}`}
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-primary transition-colors break-all flex items-center gap-1"
          >
            {cid.slice(0, 8)}…{cid.slice(-6)}
            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
          </a>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
