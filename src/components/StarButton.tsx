import { useState } from "react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/button";
import { Star } from "lucide-react";
import { useStarModel, useStarDataset } from "@pullbase/api-client";
import { useToast } from "@/hooks/use-toast";

interface StarButtonProps {
  modelId: number;
  initialCount: number;
  initialStarred?: boolean;
  type?: "model" | "dataset";
}

export function StarButton({ modelId, initialCount, initialStarred = false, type = "model" }: StarButtonProps) {
  const { address, isConnected } = useAccount();
  const { toast } = useToast();
  const [count, setCount] = useState(initialCount);
  const [isStarred, setIsStarred] = useState(initialStarred);

  const { mutate: starModel, isPending: isPendingModel } = useStarModel();
  const { mutate: starDataset, isPending: isPendingDataset } = useStarDataset();
  const isPending = isPendingModel || isPendingDataset;

  const handleStar = () => {
    if (!isConnected || !address) {
      toast({
        title: "Wallet Not Connected",
        description: `Please connect your wallet to star ${type === "dataset" ? "datasets" : "models"}.`,
        variant: "destructive",
      });
      return;
    }

    const onSuccess = (res: { starCount: number; starred: boolean }) => {
      setCount(res.starCount);
      setIsStarred(res.starred);
    };
    const onError = () => {
      toast({
        title: "Error",
        description: `Failed to star the ${type}.`,
        variant: "destructive",
      });
    };

    if (type === "dataset") {
      starDataset({ id: modelId, data: { walletAddress: address } }, { onSuccess, onError });
    } else {
      starModel({ id: modelId, data: { walletAddress: address } }, { onSuccess, onError });
    }
  };

  return (
    <Button
      variant={isStarred ? "secondary" : "outline"}
      size="sm"
      onClick={handleStar}
      disabled={isPending}
      className={`gap-2 ${isStarred ? "text-primary" : ""}`}
    >
      <Star className={`w-4 h-4 ${isStarred ? "fill-primary" : ""}`} />
      Star
      <span className="ml-1 px-2 py-0.5 bg-background rounded-full text-xs font-mono">
        {count}
      </span>
    </Button>
  );
}
