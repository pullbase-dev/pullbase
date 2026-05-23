import { useState } from "react";
import { Sparkles, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAiAskAboutModel } from "@pullbase/api-client";

const SUGGESTED = [
  "What is this model best for?",
  "What are its limitations?",
  "How do I use it in Python?",
];

export function AskAboutModel({ modelId, modelName }: { modelId: number; modelName: string }) {
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<{ q: string; a: string }[]>([]);
  const { mutateAsync, isPending } = useAiAskAboutModel();

  async function ask(q: string) {
    const trimmed = q.trim();
    if (!trimmed || isPending) return;
    setQuestion("");
    try {
      const res = await mutateAsync({ id: modelId, data: { question: trimmed } });
      setHistory((h) => [...h, { q: trimmed, a: res.answer }]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Error";
      setHistory((h) => [...h, { q: trimmed, a: `Error: ${msg}` }]);
    }
  }

  return (
    <Card className="bg-card/40 border-border/40">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Sparkles className="w-4 h-4 text-primary" />
          Ask AI about {modelName}
        </div>
        <p className="text-xs text-muted-foreground">
          AI assistant grounded in this model's card. Answers come from the metadata + README.
        </p>

        {history.length === 0 && (
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED.map((s) => (
              <button
                key={s}
                onClick={() => ask(s)}
                className="text-xs px-2 py-1 rounded border border-border/40 hover:border-primary/40 hover:bg-primary/5 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isPending}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {history.length > 0 && (
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {history.map((m, i) => (
              <div key={i} className="space-y-1.5">
                <div className="text-xs font-semibold text-foreground/80">You: {m.q}</div>
                <div className="text-xs text-muted-foreground whitespace-pre-wrap pl-2 border-l-2 border-primary/30">
                  {m.a}
                </div>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(question);
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask anything about this model…"
            className="flex-1 bg-background/60 border border-border/40 rounded px-2.5 py-1.5 text-xs focus:outline-none focus:border-primary/50"
            disabled={isPending}
          />
          <Button type="submit" size="sm" disabled={isPending || !question.trim()}>
            {isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
