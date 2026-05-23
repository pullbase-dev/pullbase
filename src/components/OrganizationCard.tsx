import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Box, Database } from "lucide-react";
import type { Organization } from "@pullbase/api-client";

export function OrganizationCard({ org }: { org: Organization }) {
  return (
    <Link href={`/organizations/${org.id}`}>
      <Card className="h-full flex flex-col hover-elevate transition-all border-border/40 hover:border-border/80 cursor-pointer bg-card/40 backdrop-blur group">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <CardTitle className="text-xl font-medium tracking-tight">
                {org.name}
              </CardTitle>
              <div className="text-sm text-muted-foreground font-mono">
                @{org.slug}
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col gap-4">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {org.description || "No description provided."}
          </p>
          <div className="flex gap-4 text-sm font-medium mt-auto">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-muted-foreground" />
              <span>{org.modelCount} Models</span>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              <span>{org.datasetCount || 0} Datasets</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
