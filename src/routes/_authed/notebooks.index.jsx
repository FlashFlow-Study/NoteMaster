import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertTriangle, Plus, RotateCw } from "lucide-react";
import NewNotebookDialog from "@/components/app/NewNotebookDialog";
import NotebookCard from "@/components/app/NotebookCard";
import { useNotebooks } from "@/lib/notebook-store";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/notebooks/")({
  component: NotebooksDashboard,
});

function NotebooksDashboard() {
  const { items: notebooks, error, loading, retry } = useNotebooks({ withSourceCounts: true });
  const { user } = useAuth();
  const firstName = (user?.full_name || "").split(" ")[0];

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-5xl px-5 py-10 md:px-8 md:py-14">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="ff-eyebrow">NoteMaster · by FlashFlow Study</p>
            <h1 className="ff-display mt-3 text-[clamp(2rem,1.4rem+2vw,2.9rem)] text-foreground">
              {firstName ? `${firstName}'s notebooks` : "Your notebooks"}
            </h1>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              One notebook per course or paper. Add your sources, then ask, generate and revise.
            </p>
          </div>
          <NewNotebookDialog
            trigger={
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                New notebook
              </Button>
            }
          />
        </header>

        {error && (
          <div
            role="alert"
            className="mt-10 flex flex-col items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-5 py-4 text-sm sm:flex-row sm:items-center"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-destructive" />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-foreground">Couldn&apos;t load your notebooks</p>
              <p className="mt-1 text-muted-foreground">
                Check your connection and try again. Your existing notebooks have not been removed.
              </p>
            </div>
            <Button variant="outline" size="sm" className="gap-2" onClick={retry} disabled={loading}>
              <RotateCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Retry
            </Button>
          </div>
        )}

        {loading && notebooks === null && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((key) => (
              <div key={key} className="h-[148px] animate-pulse rounded-2xl border border-border bg-card" />
            ))}
          </div>
        )}

        {notebooks && notebooks.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {notebooks.map((notebook) => (
              <NotebookCard key={notebook.id} notebook={notebook} />
            ))}
          </div>
        )}

        {!loading && !error && notebooks && notebooks.length === 0 && (
          <div className="mt-12 rounded-3xl border border-dashed border-border px-6 py-16 text-center">
            <p className="font-display text-3xl text-foreground">Start with one source.</p>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
              A lecture PDF, a chapter link, or notes you typed at 2am. NoteMaster reads it and works
              only from what it finds.
            </p>
            <NewNotebookDialog
              trigger={
                <Button className="mt-6 gap-2">
                  <Plus className="h-4 w-4" />
                  Create a notebook
                </Button>
              }
            />
          </div>
        )}

        <p className="mt-12 text-center text-[11px] text-muted-foreground">
          <Link to="/" className="hover:text-foreground">
            Back to flashflowstudy.com
          </Link>
        </p>
      </div>
    </div>
  );
}