import { Link } from "wouter";
import { Building2, Box, Users, Database } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Organization } from "@pullbase/api-client";

function formatNum(n?: number | null) {
  if (!n) return "0";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

function OrgAvatar({ name, avatarUrl }: { name: string; avatarUrl?: string | null }) {
  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        className="w-8 h-8 rounded-lg object-cover border border-primary/20"
        onError={(e) => {
          (e.currentTarget as HTMLImageElement).style.display = "none";
          (e.currentTarget.nextElementSibling as HTMLElement | null)?.style.setProperty("display", "flex");
        }}
      />
    );
  }
  return (
    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center">
      <Building2 className="w-3.5 h-3.5 text-primary" />
    </div>
  );
}

export function OrgRowSkeleton() {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border/30">
      <Skeleton className="shrink-0 w-8 h-8 rounded-lg mt-0.5" />
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        <Skeleton className="h-4 w-36 rounded" />
        <Skeleton className="h-3 w-24 rounded" />
      </div>
      <div className="shrink-0 flex items-center gap-3">
        <Skeleton className="h-3.5 w-8 rounded" />
        <Skeleton className="h-3.5 w-8 rounded" />
        <Skeleton className="h-3.5 w-8 rounded" />
      </div>
    </div>
  );
}

export function FeaturedOrganizationRow({ org }: { org: Organization }) {
  return (
    <Link href={`/organizations/${org.id}`}>
      <div className="group flex items-center gap-3 px-4 py-3 border-b border-border/30 hover:bg-white/[0.03] transition-colors cursor-pointer last:border-0">
        <div className="shrink-0 mt-0.5 relative">
          <OrgAvatar name={org.name} avatarUrl={org.avatarUrl} />
          {org.avatarUrl && (
            <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 items-center justify-center hidden absolute inset-0">
              <Building2 className="w-3.5 h-3.5 text-primary" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate block">
            {org.name}
          </span>
          <span className="text-[11px] text-muted-foreground/60 font-mono">@{org.slug}</span>
        </div>
        <div className="shrink-0 flex items-center gap-3 text-xs text-muted-foreground/70">
          <span className="flex items-center gap-1">
            <Users className="w-3 h-3" />{formatNum(org.memberCount)}
          </span>
          <span className="flex items-center gap-1">
            <Box className="w-3 h-3" />{formatNum(org.modelCount)}
          </span>
          <span className="flex items-center gap-1">
            <Database className="w-3 h-3" />{formatNum(org.datasetCount)}
          </span>
        </div>
      </div>
    </Link>
  );
}
