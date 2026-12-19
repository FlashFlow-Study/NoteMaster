import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { refreshNotebooks } from "@/lib/notebook-store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Trash2 } from "lucide-react";
import { sourceFallback } from "./source-fallback";

export default function NotebookCard({ notebook }) {
  const [deleting, setDeleting] = useState(false);
  const description = notebook.description?.trim();

  const remove = async () => {
    setDeleting(true);
    try {
      const query = { notebook_id: notebook.id };
      await base44.entities.Source.deleteMany(query);
      await base44.entities.Message.deleteMany(query);
      await base44.entities.Note.deleteMany(query);
      await base44.entities.Artifact.deleteMany(query);
      await base44.entities.Notebook.delete(notebook.id);
      refreshNotebooks();
    } finally {
      setDeleting(false);
    }
  };

  const updated = notebook.updated_date
    ? new Date(notebook.updated_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
    : "Not updated yet";

  return (
    <div className="group relative">
      <Link
        to="/notebooks/$notebookId"
        params={{ notebookId: notebook.id }}
        className="flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-[0_22px_45px_-38px_rgba(26,24,21,0.7)]"
      >
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-secondary text-lg">
          {notebook.emoji || "📘"}
        </span>
        <span className="mt-4 line-clamp-2 text-[15px] font-semibold leading-snug text-foreground">
          {notebook.title}
        </span>
        <span
          className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-muted-foreground"
          aria-busy={notebook.sourceCountPending || undefined}
        >
          {description || (notebook.sourceCountPending ? "\u00a0" : sourceFallback(notebook.sourceCount))}
        </span>
        <span className="mt-auto pt-4 text-[11px] text-muted-foreground">Updated {updated}</span>
      </Link>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <button
            type="button"
            className="absolute right-3 top-3 rounded-lg p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-secondary hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100"
            aria-label={`Delete ${notebook.title}`}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{notebook.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              Its sources, chats, notes and study material are deleted too. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={remove} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete notebook"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}