import { useParams } from "wouter";
import { useGetUserProfile, useGetUserModels, useListDatasets, getGetUserProfileQueryKey, getGetUserModelsQueryKey, getListDatasetsQueryKey } from "@pullbase/api-client";
import { Skeleton } from "@/components/ui/skeleton";
import { ModelCard } from "@/components/ModelCard";
import { DatasetCard } from "@/components/DatasetCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Box, Database, Star, Terminal } from "lucide-react";

export default function UserProfile() {
  const { walletAddress } = useParams<{ walletAddress: string }>();
  
  const { data: profile, isLoading: profileLoading } = useGetUserProfile(walletAddress || "", {
    query: { enabled: !!walletAddress, queryKey: getGetUserProfileQueryKey(walletAddress || "") }
  });

  const { data: modelsData, isLoading: modelsLoading } = useGetUserModels(walletAddress || "", {
    query: { enabled: !!walletAddress, queryKey: getGetUserModelsQueryKey(walletAddress || "") }
  });

  const datasetsParams = walletAddress ? { ownerAddress: walletAddress } : undefined;
  const { data: datasetsData, isLoading: datasetsLoading } = useListDatasets(datasetsParams, {
    query: { enabled: !!walletAddress, queryKey: getListDatasetsQueryKey(datasetsParams) }
  });

  if (profileLoading) {
    return (
      <div className="container py-10 px-4 mx-auto max-w-5xl">
        <div className="flex items-center gap-6 mb-10">
          <Skeleton className="w-24 h-24 rounded-full" />
          <div>
            <Skeleton className="h-8 w-48 mb-2" />
            <Skeleton className="h-5 w-32" />
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container py-20 px-4 text-center mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold mb-2">User not found</h1>
        <p className="text-muted-foreground mb-6">This wallet address has not interacted with PullBase yet.</p>
        <div className="inline-block bg-card/40 p-4 rounded-lg font-mono text-sm break-all">
          {walletAddress}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 mx-auto max-w-5xl">
      <div className="flex flex-col md:flex-row items-start gap-8 mb-10 pb-8 border-b border-border/40">
        <Avatar className="w-24 h-24 border-2 border-border/50">
          <AvatarImage src={profile.avatarUrl || undefined} />
          <AvatarFallback className="text-2xl bg-primary/10 text-primary">
            {profile.username.substring(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight mb-1">
            {profile.displayName || profile.username}
          </h1>
          <div className="text-muted-foreground font-mono mb-4 text-sm bg-secondary/30 inline-block px-2 py-1 rounded">
            {walletAddress}
          </div>
          
          {profile.bio && (
            <p className="max-w-2xl mb-6">{profile.bio}</p>
          )}

          <div className="flex gap-6 text-sm">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{profile.modelCount}</span> <span className="text-muted-foreground">Models</span>
            </div>
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{profile.datasetCount}</span> <span className="text-muted-foreground">Datasets</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-muted-foreground" />
              <span className="font-medium">{profile.starCount}</span> <span className="text-muted-foreground">Stars received</span>
            </div>
          </div>
        </div>
      </div>

      <Tabs defaultValue="models" className="w-full">
        <TabsList className="mb-6 bg-transparent border-b border-border/40 w-full justify-start h-auto p-0 rounded-none">
          <TabsTrigger value="models" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">
            <Box className="w-3.5 h-3.5 mr-1.5" />Models {modelsData?.items?.length != null && <span className="ml-1.5 text-xs text-muted-foreground">({modelsData.items.length})</span>}
          </TabsTrigger>
          <TabsTrigger value="datasets" className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-4 py-2">
            <Database className="w-3.5 h-3.5 mr-1.5" />Datasets {datasetsData?.items?.length != null && <span className="ml-1.5 text-xs text-muted-foreground">({datasetsData.items.length})</span>}
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="models">
          {modelsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
            </div>
          ) : modelsData?.items && modelsData.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {modelsData.items.map(model => (
                <ModelCard key={model.id} model={model} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-card/10 border border-border/40 rounded-lg">
              <Terminal className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">This user has not published any models.</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="datasets">
          {datasetsLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
            </div>
          ) : datasetsData?.items && datasetsData.items.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {datasetsData.items.map(dataset => (
                <DatasetCard key={dataset.id} dataset={dataset} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-card/10 border border-border/40 rounded-lg">
              <Database className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">This user has not published any datasets.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
