import { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Markdown from "@/components/notebook/Markdown";
import Flashcards from "@/components/notebook/Flashcards";
import Quiz from "@/components/notebook/Quiz";
import { formatMade } from "@/lib/format-date";

const LABELS = {
  study_guide: "Study guide",
  faq: "FAQ",
  timeline: "Timeline",
  briefing: "Briefing",
  flashcards: "Flashcards",
  quiz: "Quiz",
  audio: "Audio overview",
};

export default function ArtifactDialog({ artifact, busy, onRegenerate, onClose }) {
  const [confirming, setConfirming] = useState(false);
  const kind = artifact?.kind;

  useEffect(() => {
    setConfirming(false);
  }, [artifact?.id, artifact?.generated_at]);

  return (
    <Dialog open={!!artifact} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {LABELS[kind] || "Output"}
          </p>
          <DialogTitle className="pr-8 text-left font-heading text-lg leading-snug">
            {artifact?.title}
          </DialogTitle>
        </DialogHeader>

        {kind === "flashcards" && <Flashcards cards={artifact?.data?.cards || []} />}
        {kind === "quiz" && <Quiz questions={artifact?.data?.questions || []} />}

        {kind === "audio" && (
          <div className="space-y-4">
            {artifact?.data?.url ? (
              <audio
                controls
                src={artifact.data.url}
                aria-label={artifact.title ? `Audio overview: ${artifact.title}` : "Audio overview"}
                className="w-full"
              />
            ) : (
              <p className="text-sm text-muted-foreground">The audio file is not available.</p>
            )}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                Script
              </p>
              {artifact?.content?.trim() ? (
                <p className="mt-1.5 text-[13px] leading-relaxed text-foreground/80">
                  {artifact.content}
                </p>
              ) : (
                <p className="mt-1.5 text-sm text-muted-foreground">
                  No script is available for this audio overview.
                </p>
              )}
            </div>
          </div>
        )}

        {!["flashcards", "quiz", "audio"].includes(kind) && (
          <Markdown>{artifact?.content}</Markdown>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-border pt-3">
          <p className="text-[11px] text-muted-foreground">
            Made {formatMade(artifact?.generated_at || artifact?.created_date)}
          </p>

          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            {confirming ? (
              <>
                <span className="text-[11px] text-muted-foreground">
                  Replaces this version and costs credits.
                </span>
                <Button size="sm" onClick={() => onRegenerate?.(kind)} disabled={!!busy}>
                  {busy === kind ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Yes, regenerate
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirming(false)} disabled={!!busy}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setConfirming(true)} disabled={!!busy}>
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </Button>
            )}
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground">
          AI-generated, check against your source.
        </p>
      </DialogContent>
    </Dialog>
  );
}