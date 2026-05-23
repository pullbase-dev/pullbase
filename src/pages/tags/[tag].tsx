import { useParams, Link } from "wouter";
import { useListModels, useListDatasets, getListModelsQueryKey, getListDatasetsQueryKey } from "@pullbase/api-client";
import { ModelCard } from "@/components/ModelCard";
import { DatasetCard } from "@/components/DatasetCard";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tag, Brain, Database } from "lucide-react";

export default function TagPage() {
  const { tag } = useParams<{ tag: string }>();

  const modelParams = { tag };
  const datasetParams = { tag };

  const { data: modelsData, isLoading: modelsLoading } = useListModels(modelParams, {
    query: { enabled: !!tag, queryKey: getListModelsQueryKey(modelParams) }
  });
  const { data: datasetsData, isLoading: datasetsLoading } = useListDatasets(datasetParams, {
    query: { enabled: !!tag, queryKey: getListDatasetsQueryKey(datasetParams) }
  });

  const isLoading = modelsLoading || datasetsLoading;

  return (
    <div className="container py-10 px-4 mx-auto max-w-7xl">
      <div className="flex items-center gap-3 mb-8 border-b border-border/40 pb-8">
        <Tag className="w-6 h-6 text-primary" />
        <h1 className="text-3xl font-bold tracking-tight">
          <span className="text-muted-foreground font-normal">#</span>{tag}
        </h1>
        {!isLoading && (
          <Badge variant="outline" className="ml-2 text-sm">
            {(modelsData?.total ?? 0) + (datasetsData?.total ?? 0)} results
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array(8).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
        </div>
      ) : (
        <div className="space-y-10">
          {(modelsData?.items?.length ?? 0) > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-4 h-4 text-primary" />
                <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Models</h2>
                <Badge variant="outline" className="text-xs">{modelsData?.total}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {modelsData?.items.map((m) => <ModelCard key={m.id} model={m} />)}
              </div>
            </section>
          )}
          {(datasetsData?.items?.length ?? 0) > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Database className="w-4 h-4 text-blue-400" />
                <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Datasets</h2>
                <Badge variant="outline" className="text-xs">{datasetsData?.total}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {datasetsData?.items.map((d) => <DatasetCard key={d.id} dataset={d} />)}
              </div>
            </section>
          )}
          {(modelsData?.total ?? 0) + (datasetsData?.total ?? 0) === 0 && (
            <div className="text-center py-20 bg-card/10 border border-border/40 rounded-lg">
              <p className="text-muted-foreground">No items found with tag <strong>#{tag}</strong>.</p>
              <Link href="/models" className="text-primary hover:underline text-sm mt-2 inline-block">Browse all models</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
