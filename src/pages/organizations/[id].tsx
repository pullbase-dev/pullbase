import { useParams, Link } from "wouter";
import { useGetOrganization, getGetOrganizationQueryKey } from "@pullbase/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ModelCard } from "@/components/ModelCard";
import { Building2, Users, Box, Download } from "lucide-react";

export default function OrganizationDetail() {
  const { id } = useParams<{ id: string }>();
  const orgId = parseInt(id, 10);
  
  const { data: org, isLoading } = useGetOrganization(orgId, {
    query: { enabled: !isNaN(orgId), queryKey: getGetOrganizationQueryKey(orgId) }
  });

  if (isLoading) {
    return (
      <div className="container py-10 px-4 mx-auto max-w-7xl">
        <div className="flex items-center gap-6 mb-8">
          <Skeleton className="w-20 h-20 rounded-lg" />
          <div>
            <Skeleton className="h-10 w-48 mb-2" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <Skeleton className="h-10 w-32 mb-6" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="container py-20 px-4 text-center mx-auto max-w-7xl">
        <h1 className="text-2xl font-bold mb-2">Organization not found</h1>
        <p className="text-muted-foreground mb-6">The organization you are looking for does not exist.</p>
        <Button asChild>
          <Link href="/organizations">Back to Organizations</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 mx-auto max-w-7xl">
      <div className="flex flex-col md:flex-row items-start gap-6 mb-10 pb-8 border-b border-border/40">
        <div className="h-20 w-20 rounded-xl bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
          <Building2 className="w-10 h-10" />
        </div>
        <div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">{org.name}</h1>
          <div className="text-lg text-muted-foreground font-mono mb-4">
            @{org.slug}
          </div>
          {org.description && (
            <p className="max-w-2xl">{org.description}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3">
          <h2 className="text-2xl font-bold tracking-tight mb-6 flex items-center gap-2">
            <Box className="w-5 h-5 text-primary" /> Models
          </h2>
          
          {org.models && org.models.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {org.models.map(model => (
                <ModelCard key={model.id} model={model} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-card/10 border border-border/40 rounded-lg">
              <p className="text-muted-foreground">This organization has no public models yet.</p>
            </div>
          )}
        </div>

        <div>
          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Org Details</h3>
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-secondary/50 flex items-center justify-center">
                <Users className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <div className="font-medium">{org.memberCount} Members</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-secondary/50 flex items-center justify-center">
                <Box className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <div className="font-medium">{org.modelCount} Models</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-secondary/50 flex items-center justify-center">
                <Download className="w-4 h-4 text-muted-foreground" />
              </div>
              <div>
                <div className="font-medium">{(org.totalDownloads ?? 0).toLocaleString()} Downloads</div>
                <div className="text-xs text-muted-foreground">across all models</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
