import { Link, useRouterState } from "@tanstack/react-router";
import Brand from "@/components/brand/Brand";
import { useAuth } from "@/lib/AuthContext";

const SECTIONS = [
  { id: "workspace", label: "Workspace" },
  { id: "studio", label: "Studio" },
  { id: "how", label: "How it works" },
];

export default function SiteNav() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const onHome = useRouterState({ select: (state) => state.location.pathname === "/" });

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="ff-container flex h-16 items-center justify-between gap-6">
        <Link to="/" aria-label="NoteMaster home" className="shrink-0">
          <Brand />
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          {SECTIONS.map((section) =>
            onHome ? (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="transition-colors hover:text-foreground"
              >
                {section.label}
              </a>
            ) : (
              <Link
                key={section.id}
                to="/"
                hash={section.id}
                className="transition-colors hover:text-foreground"
              >
                {section.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-1.5">
          {!isLoadingAuth && isAuthenticated ? (
            <Link
              to="/notebooks"
              className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
            >
              Open notebooks
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground sm:block"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
              >
                Start free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}