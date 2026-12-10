import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { refreshNotebooks } from "@/lib/notebook-store";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import EmojiPicker from "@/components/app/EmojiPicker";
import { Loader2 } from "lucide-react";

export default function NewNotebookDialog({ trigger }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [emoji, setEmoji] = useState("📘");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const reset = () => {
    setTitle("");
    setDescription("");
    setEmoji("📘");
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!title.trim()) {
      setError("Give your notebook a title.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const notebook = await base44.entities.Notebook.create({
        title: title.trim(),
        description: description.trim(),
        emoji,
      });
      refreshNotebooks();
      setOpen(false);
      reset();
      navigate({ to: "/notebooks/$notebookId", params: { notebookId: notebook.id } });
    } catch (err) {
      setError(err?.message || "That did not save. Try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) reset();
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading">New notebook</DialogTitle>
          <DialogDescription>
            One notebook per course, paper or exam. Add sources once it exists.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nb-title">Title</Label>
            <Input
              id="nb-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Ottoman Empire — midterm"
              maxLength={120}
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="nb-desc">What it covers (optional)</Label>
            <Textarea
              id="nb-desc"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Lectures 4-7, the reader, and my seminar notes"
              rows={2}
              maxLength={300}
            />
          </div>

          <div className="space-y-2">
            <Label>Cover</Label>
            <EmojiPicker value={emoji} onChange={setEmoji} />
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Create notebook
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}