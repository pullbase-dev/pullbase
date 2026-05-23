import { useParams, Link } from "wouter";
import { useGetDataset, getGetDatasetQueryKey, useRecordDatasetDownload } from "@pullbase/api-client";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StarButton } from "@/components/StarButton";
import { formatBytes, formatNumber } from "@/lib/format";
import { Download, HardDrive, Calendar, Table2, FileCode2, ExternalLink, Link2, Database, Wallet, Github } from "lucide-react";
import ReactMarkdown from "react-markdown";

export default function DatasetDetail() {
  const { id } = useParams<{ id: string }>();
  const datasetId = parseInt(id, 10);
  const queryClient = useQueryClient();
  const { mutate: recordDownload } = useRecordDatasetDownload();

  const { data: dataset, isLoading } = useGetDataset(datasetId, {
    query: { enabled: !isNaN(datasetId), queryKey: getGetDatasetQueryKey(datasetId) }
  });

  if (isLoading) {
    return (
      <div className="container py-10 px-4 mx-auto max-w-7xl">
        <Skeleton className="h-12 w-1/2 mb-4" />
        <Skeleton className="h-6 w-1/3 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2"><Skeleton className="h-64 w-full" /></div>
          <div><Skeleton className="h-64 w-full" /></div>
        </div>
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="container py-20 px-4 text-center mx-auto max-w-7xl">
        <h1 className="text-2xl font-bold mb-2">Dataset not found</h1>
        <p className="text-muted-foreground mb-6">The dataset you are looking for does not exist or has been removed.</p>
        <Button asChild><Link href="/datasets">Back to Datasets</Link></Button>
      </div>
    );
  }

  return (
    <div className="container py-10 px-4 mx-auto max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-8 border-b border-border/40 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Link href={`/profile/${dataset.ownerAddress}`} className="text-primary hover:underline text-lg font-medium">
              {dataset.ownerUsername}
            </Link>
            <span className="text-muted-foreground">/</span>
            <h1 className="text-3xl font-bold tracking-tight">{dataset.name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <Badge variant="secondary" className="bg-secondary/50">{dataset.task}</Badge>
            <Badge variant="outline">{dataset.format}</Badge>
            {dataset.license && <Badge variant="outline" className="border-border/40">{dataset.license}</Badge>}
            {dataset.language && <Badge variant="outline" className="border-border/40">{dataset.language}</Badge>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StarButton modelId={dataset.id} initialCount={dataset.starCount} type="dataset" />
          {dataset.ipfsCid ? (
            <Button
              variant="default"
              className="gap-2"
              onClick={() => {
                recordDownload({ id: dataset.id }, {
                  onSuccess: () => {
                    queryClient.invalidateQueries({ queryKey: getGetDatasetQueryKey(datasetId) });
                  },
                });
                window.open(`https://ipfs.io/ipfs/${dataset.ipfsCid}`, "_blank", "noopener,noreferrer");
              }}
            >
              <Download className="w-4 h-4" /> Download
            </Button>
          ) : (
            <Button variant="default" className="gap-2" disabled>
              <Download className="w-4 h-4" /> Download
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {dataset.readme ? (
            <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
              <ReactMarkdown>{dataset.readme}</ReactMarkdown>
            </div>
          ) : (
            <div className="text-center py-20 bg-card/10 border border-border/40 rounded-lg">
              <FileCode2 className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">No README provided for this dataset.</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {/* Dataset details */}
          <Card className="bg-card/40 backdrop-blur border-border/40">
            <CardContent className="p-6">
              <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Dataset Details</h3>
              <dl className="space-y-4 text-sm">
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><HardDrive className="w-4 h-4" /> Size</dt>
                  <dd className="font-mono">{formatBytes(dataset.sizeBytes)}</dd>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><Table2 className="w-4 h-4" /> Rows</dt>
                  <dd className="font-mono">{formatNumber(dataset.rowCount)}</dd>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><Download className="w-4 h-4" /> Downloads</dt>
                  <dd className="font-mono">{dataset.downloadCount}</dd>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-border/40">
                  <dt className="text-muted-foreground flex items-center gap-2"><Calendar className="w-4 h-4" /> Updated</dt>
                  <dd>{new Date(dataset.updatedAt).toLocaleDateString()}</dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-muted-foreground flex items-center gap-2"><Wallet className="w-4 h-4" /> Owner</dt>
                  <dd>
                    <Link href={`/profile/${dataset.ownerAddress}`} className="font-mono text-xs text-primary hover:underline" title={dataset.ownerAddress}>
                      {dataset.ownerAddress.slice(0, 6)}…{dataset.ownerAddress.slice(-4)}
                    </Link>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          {/* GitHub source */}
          {dataset.sourceUrl && (
            <Card className="bg-card/40 backdrop-blur border-border/40">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Github className="w-4 h-4" /> Source
                </h3>
                <a href={dataset.sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline break-all flex items-start gap-1.5">
                  <Github className="w-4 h-4 shrink-0 mt-0.5" />
                  {dataset.sourceUrl.replace(/^https?:\/\/(www\.)?/, "")}
                  <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 opacity-60" />
                </a>
              </CardContent>
            </Card>
          )}

          {/* IPFS storage */}
          {dataset.ipfsCid && (
            <Card className="bg-card/40 backdrop-blur border-border/40">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Link2 className="w-4 h-4" /> IPFS Storage
                </h3>
                <dl className="space-y-3 text-sm">
                  <div>
                    <dt className="text-muted-foreground text-xs mb-1">Content ID</dt>
                    <dd>
                      <a
                        href={`https://ipfs.io/ipfs/${dataset.ipfsCid}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-primary hover:underline break-all flex items-start gap-1"
                      >
                        {dataset.ipfsCid}
                        <ExternalLink className="w-3 h-3 shrink-0 mt-0.5" />
                      </a>
                    </dd>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-border/30">
                    <dt className="text-muted-foreground flex items-center gap-2">
                      <Calendar className="w-4 h-4" /> Published
                    </dt>
                    <dd className="text-xs">{new Date(dataset.createdAt).toLocaleDateString()}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          )}

          {dataset.ipfsCid && (
            <Card className="bg-card/40 backdrop-blur border-border/40">
              <CardContent className="p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">Download from IPFS</h3>
                <div className="bg-background rounded-md p-4 font-mono text-xs overflow-x-auto border border-border/40">
                  <div className="text-muted-foreground mb-2"># Via public gateway</div>
                  <div className="mb-4 break-all">curl -L https://ipfs.io/ipfs/{dataset.ipfsCid} -o dataset.json</div>
                  <div className="text-muted-foreground mb-2"># Or with a local IPFS node</div>
                  <div className="break-all">ipfs get {dataset.ipfsCid}</div>
                </div>
              </CardContent>
            </Card>
          )}

          {dataset.tags && dataset.tags.length > 0 && (
            <div>
              <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {dataset.tags.map((tag) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                    <Badge variant="secondary" className="bg-secondary/30 hover:bg-secondary/50 font-normal cursor-pointer">
                      #{tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Empty storage state */}
          {!dataset.ipfsCid && (
            <Card className="bg-card/20 backdrop-blur border-border/20">
              <CardContent className="p-5 flex flex-col items-center text-center gap-3">
                <Database className="w-8 h-8 text-muted-foreground opacity-40" />
                <p className="text-sm text-muted-foreground">No file attached to this dataset.</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
