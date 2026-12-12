import { Link } from "@tanstack/react-router";
import Brand from "@/components/brand/Brand";
import { useAuth } from "@/lib/AuthContext";

const SECTIONS = [
  { id: "workspace", label: "Workspace" },
  { id: "studio", label: "Studio" },
  { id: "how", label: "How it works" },
];

const sectionLinks = SECTIONS.map((section) => (
  <a
    key={section.id}
    href={`#${section.id}`}
    className="shrink-0 transition-colors hover:text-foreground"
  >
    {section.label}
  </a>
));

export default function SiteNav() {
  const { isAuthenticated, isLoadingAuth } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="ff-container flex h-16 items-center justify-between gap-6">
        <Link to="/" aria-label="NoteMaster home" className="shrink-0">
          <Brand />
        </Link>

        <nav
          aria-label="Page sections"
          className="hidden items-center gap-7 text-sm text-muted-foreground md:flex"
        >
          {sectionLinks}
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

      {/* Below md the links above are hidden, so they get their own compact row. */}
      <nav
        aria-label="Page sections"
        className="ff-container flex h-10 items-center gap-5 overflow-x-auto border-t border-border/60 text-[13px] text-muted-foreground md:hidden"
      >
        {sectionLinks}
      </nav>
    </header>
  );
}