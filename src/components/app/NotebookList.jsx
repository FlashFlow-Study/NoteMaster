import { Link, useLocation } from "@tanstack/react-router";

export default function NotebookList({ notebooks, error, onRetry, onNavigate }) {
  const location = useLocation();

  if (error && !notebooks?.length) {
    return (
      <div className="px-3 py-2 text-[13px] leading-relaxed text-muted-foreground">
        <p>Couldn&apos;t load notebooks.</p>
        <button type="button" onClick={onRetry} className="h-10 font-medium text-foreground underline">
          Try again
        </button>
      </div>
    );
  }

  if (notebooks === null) {
    return (
      <div className="space-y-1.5 px-2">
        {[0, 1, 2].map((key) => (
          <div key={key} className="h-10 animate-pulse rounded-lg bg-foreground/5" />
        ))}
      </div>
    );
  }

  if (!notebooks.length) {
    return (
      <p className="px-3 py-2 text-[13px] leading-relaxed text-muted-foreground">
        No notebooks yet. Create one and add your first source.
      </p>
    );
  }

  return (
    <nav className="space-y-0.5 px-2">
      {notebooks.map((notebook) => {
        const active = location.pathname === `/notebooks/${notebook.id}`;
        return (
          <Link
            key={notebook.id}
            to="/notebooks/$notebookId"
            params={{ notebookId: notebook.id }}
            onClick={onNavigate}
            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
              active
                ? "bg-foreground text-background"
                : "text-foreground/80 hover:bg-sidebar-accent hover:text-foreground"
            }`}
          >
            <span className="text-sm leading-none">{notebook.emoji || "📘"}</span>
            <span className="truncate">{notebook.title}</span>
          </Link>
        );
      })}
    </nav>
  );
}