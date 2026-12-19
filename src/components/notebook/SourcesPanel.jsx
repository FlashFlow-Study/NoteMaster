import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { formatSourceLength } from "@/lib/format-source-length";
import AddSourceDialog from "@/components/notebook/AddSourceDialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FileText, Link2, NotebookPen, Plus, Trash2 } from "lucide-react";

const ICONS = { pdf: FileText, link: Link2, text: NotebookPen, file: FileText };

export function formatSourceLength(source) {
  if (source.word_count) {
    return `${source.word_count.toLocaleString("en-US")} words`;
  }

  const charCount = Number(source.char_count) || 0;
  if (charCount < 1000) {
    return `${charCount.toLocaleString("en-US")} chars`;
  }

  return `${Math.round(charCount / 1000)}k chars`;
}

export default function SourcesPanel({ notebookId, sources, onReload }) {
  const [adding, setAdding] = useState(false);
  const [preview, setPreview] = useState(null);
  // The source waiting for the person to confirm its removal.
  const [confirming, setConfirming] = useState(null);
  const [removing, setRemoving] = useState(false);

  const remove = async () => {
    if (!confirming) return;
    setRemoving(true);
    try {
      await base44.entities.Source.delete(confirming.id);
      await onReload();
    } finally {
      setRemoving(false);
      setConfirming(null);
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div>
          <p className="text-[13px] font-semibold text-foreground">Sources</p>
          <p className="text-[11px] text-muted-foreground">
            {sources.length} {sources.length === 1 ? "source" : "sources"}
          </p>
        </div>
        <Button size="sm" variant="outline" className="h-8 gap-1.5" onClick={() => setAdding(true)}>
          <Plus className="h-3.5 w-3.5" />
          Add
        </Button>
      </div>

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-3">
        {!sources.length && (
          <div className="rounded-xl border border-dashed border-border p-4 text-center">
            <p className="text-[13px] font-medium text-foreground">No sources yet</p>
            <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">
              Add a PDF, a link or pasted notes. Everything else works from these.
            </p>
            <Button size="sm" className="mt-3 gap-1.5" onClick={() => setAdding(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add source
            </Button>
          </div>
        )}

        {sources.map((source) => {
          const Icon = ICONS[source.kind] || FileText;
          return (
            <div
              key={source.id}
              className="group flex items-start gap-2 rounded-lg border border-transparent px-2 py-2 transition-colors hover:border-border hover:bg-card"
            >
              <button
                type="button"
                onClick={() => setPreview(source)}
                className="flex min-w-0 flex-1 items-start gap-2 text-left"
              >
                <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" strokeWidth={1.8} />
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium leading-snug text-foreground">
                    {source.title}
                  </span>
                  <span className="block text-[11px] text-muted-foreground">
                    {source.kind === "link" ? "Web page" : source.kind === "pdf" ? "PDF" : "Text"} ·{" "}
                    {formatSourceLength(source)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => remove(source)}
                className="mt-0.5 shrink-0 rounded p-1 text-muted-foreground opacity-100 transition-opacity hover:text-destructive focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)_and_(min-width:1024px)]:opacity-0 [@media(hover:hover)_and_(min-width:1024px)]:group-hover:opacity-100"
                aria-label={`Remove ${source.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>

      <AddSourceDialog
        open={adding}
        onOpenChange={setAdding}
        notebookId={notebookId}
        onAdded={onReload}
      />

      <AlertDialog
        open={!!confirming}
        onOpenChange={(next) => !next && !removing && setConfirming(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove “{confirming?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              New answers and study material will not use it. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={removing}>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={removing}>
              {removing ? "Removing…" : "Remove source"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!preview} onOpenChange={(next) => !next && setPreview(null)}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="pr-8 font-heading text-left text-base leading-snug">
              {preview?.title}
            </DialogTitle>
          </DialogHeader>
          <p className="max-h-[60vh] overflow-y-auto whitespace-pre-wrap text-[13px] leading-relaxed text-muted-foreground">
            {preview?.content}
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}