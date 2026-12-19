import { useId, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2 } from "lucide-react";

export default function NotesPanel({ notebookId, notes, setNotes }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deletingNoteId, setDeletingNoteId] = useState(null);

  const save = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Give the note a title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const note = await base44.entities.Note.create({
        notebook_id: notebookId,
        title: title.trim(),
        content: content.trim(),
      });
      setNotes((prev) => [note, ...prev]);
      setTitle("");
      setContent("");
      setOpen(false);
    } catch (err) {
      setError(err?.message || "That did not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (note) => {
    setDeletingNoteId(note.id);
    setDeleteError("");
    try {
      await base44.entities.Note.delete(note.id);
      setNotes((prev) => prev.filter((item) => item.id !== note.id));
    } catch {
      // Keep the note in place so the user can retry the deletion.
      setDeleteError("Could not delete this note. It is still here; please try again.");
    } finally {
      setDeletingNoteId(null);
    }
  };

  return (
    <div className="space-y-3">
      {deleteError && (
        <p role="alert" className="text-[12px] text-destructive">
          {deleteError}
        </p>
      )}

      {!open && (
        <Button size="sm" variant="outline" className="w-full gap-1.5" onClick={() => setOpen(true)}>
          <Plus className="h-3.5 w-3.5" />
          New note
        </Button>
      )}

      {open && (
        <form onSubmit={save} className="space-y-2 rounded-xl border border-border bg-card p-3">
          <label htmlFor={titleId} className="sr-only">
            Note title
          </label>
          <Input
            id={titleId}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Note title"
            maxLength={140}
            autoFocus
          />
          <label htmlFor={contentId} className="sr-only">
            Note text
          </label>
          <Textarea
            id={contentId}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="What you want to remember…"
            rows={4}
          />
          {error && <p className="text-[12px] text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={saving} className="flex-1">
              {saving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Save note
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setTitle("");
                setContent("");
                setError("");
                setOpen(false);
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {!notes.length && !open && (
        <p className="px-1 text-[12px] leading-relaxed text-muted-foreground">
          Notes you keep sit next to your sources — good for quotes, corrections and exam clues.
        </p>
      )}

      {notes.map((note) => (
        <div key={note.id} className="group rounded-xl border border-border bg-card p-3">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-semibold text-foreground">{note.title}</p>
            <button
              type="button"
              onClick={() => remove(note)}
              disabled={deletingNoteId === note.id}
              className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100 disabled:cursor-wait disabled:opacity-50"
              className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={`Delete ${note.title}`}
            >
              {deletingNoteId === note.id ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Trash2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
          {note.content && (
            <p className="mt-1 whitespace-pre-wrap text-[12px] leading-relaxed text-muted-foreground">
              {note.content}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}