import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { useNotebookData } from "@/hooks/useNotebookData";
import SourcesPanel from "@/components/notebook/SourcesPanel";
import ChatPanel from "@/components/notebook/ChatPanel";
import StudioPanel from "@/components/notebook/StudioPanel";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authed/notebooks/$notebookId")({
  component: NotebookWorkspace,
});

const TABS = [
  { id: "sources", label: "Sources" },
  { id: "chat", label: "Chat" },
  { id: "studio", label: "Studio" },
];

function NotebookWorkspace() {
  const { notebookId } = Route.useParams();
  const data = useNotebookData(notebookId);
  const [tab, setTab] = useState("chat");

  useEffect(() => {
    if (!data.loading && data.notebook && !data.sources.length) setTab("sources");
  }, [data.loading, data.notebook, data.sources.length]);

  if (data.loading) {
    return (
      <div className="grid h-full place-items-center">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (data.error) {
    const status = data.error?.status ?? data.error?.statusCode;
    const isAuthError = status === 401 || status === 403;
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <div className="max-w-md">
          <h1 className="font-display text-2xl text-foreground">
            {isAuthError ? "You don't have access to this notebook" : "Could not load this notebook"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isAuthError
              ? "Your session may have expired or you may not have permission to view it."
              : data.error?.message || "Something went wrong while loading your notebook. Check your connection and try again."}
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <Button type="button" onClick={data.reload} className="h-10 px-4">
              Try again
            </Button>
            <Button variant="outline" asChild className="h-10 px-4">
              <Link to="/notebooks">Back to your notebooks</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (data.notFound || !data.notebook) {
    return (
      <div className="grid h-full place-items-center px-6 text-center">
        <div>
          <p className="font-display text-2xl text-foreground">This notebook is not available</p>
          <p className="mt-2 text-sm text-muted-foreground">It may have been deleted.</p>
          <Link to="/notebooks" className="mt-4 inline-block text-sm underline underline-offset-4">
            Back to your notebooks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-3 md:px-5">
        <Link
          to="/notebooks"
          className="grid h-8 w-8 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          aria-label="All notebooks"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <span className="text-base leading-none">{data.notebook.emoji || "📘"}</span>
        <h1 className="min-w-0 truncate font-heading text-[15px] font-semibold text-foreground">
          {data.notebook.title}
        </h1>
        <span className="ml-auto shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
          {data.sources.length} {data.sources.length === 1 ? "source" : "sources"}
        </span>
      </header>

      <div
        role="group"
        aria-label="Notebook panels"
        className="flex shrink-0 gap-1 border-b border-border p-2 lg:hidden"
      >
        {TABS.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={tab === option.id}
            onClick={() => setTab(option.id)}
            className={`flex-1 rounded-md px-3 py-1.5 text-[12.5px] font-medium transition ${
              tab === option.id ? "bg-secondary text-foreground" : "text-muted-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)_minmax(0,320px)]">
        <section
          className={`${tab === "sources" ? "flex" : "hidden"} min-h-0 lg:flex lg:border-r lg:border-border`}
        >
          <SourcesPanel
            notebookId={notebookId}
            sources={data.sources}
            onReload={data.reloadSources}
          />
        </section>

        <section className={`${tab === "chat" ? "flex" : "hidden"} min-h-0 lg:flex`}>
          <ChatPanel
            notebookId={notebookId}
            sources={data.sources}
            messages={data.messages}
            onAppend={(message) => data.setMessages((prev) => [...prev, message])}
          />
        </section>

        <section
          className={`${tab === "studio" ? "flex" : "hidden"} min-h-0 lg:flex lg:border-l lg:border-border`}
        >
          <StudioPanel
            notebookId={notebookId}
            sources={data.sources}
            artifacts={data.artifacts}
            notes={data.notes}
            setArtifacts={data.setArtifacts}
            setNotes={data.setNotes}
          />
        </section>
      </div>
    </div>
  );
}