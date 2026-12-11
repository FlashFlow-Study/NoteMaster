import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Plus } from "lucide-react";
import Brand from "@/components/brand/Brand";
import FlashFlowLink from "@/components/FlashFlowLink";
import NotebookList from "@/components/app/NotebookList";
import NewNotebookDialog from "@/components/app/NewNotebookDialog";
import UserMenu from "@/components/app/UserMenu";
import { useNotebooks } from "@/lib/notebook-store";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export default function AppShell({ children }) {
  const { notebooks, error, retry } = useNotebooks();
  const [open, setOpen] = useState(false);

  const newButton = (
    <Button size="sm" className="w-full justify-start gap-2">
      <Plus className="h-4 w-4" strokeWidth={2} />
      New notebook
    </Button>
  );

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-background">
      <aside className="hidden w-[264px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="px-4 pb-4 pt-5">
          <Link to="/">
            <Brand size="sm" />
          </Link>
        </div>
        <div className="px-3 pb-3">
          <NewNotebookDialog trigger={newButton} />
        </div>
        <p className="px-4 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Notebooks
        </p>
        <div className="min-h-0 flex-1 overflow-y-auto pb-3">
          <NotebookList notebooks={notebooks} error={error} onRetry={retry} />
        </div>
        <UserMenu />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3 md:hidden">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                className="grid h-9 w-9 place-items-center rounded-lg border border-border"
                aria-label="Open notebooks"
              >
                <Menu className="h-4 w-4" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="flex w-[280px] flex-col gap-3 bg-sidebar p-0">
              <SheetTitle className="sr-only">Notebooks</SheetTitle>
              <div className="px-4 pt-5">
                <Link to="/">
                  <Brand size="sm" />
                </Link>
              </div>
              <div className="px-3">
                <NewNotebookDialog
                  trigger={
                    <Button size="sm" className="w-full justify-start gap-2">
                      <Plus className="h-4 w-4" />
                      New notebook
                    </Button>
                  }
                />
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto">
                <NotebookList
                  notebooks={notebooks}
                  error={error}
                  onRetry={retry}
                  onNavigate={() => setOpen(false)}
                />
              </div>
              <UserMenu />
            </SheetContent>
          </Sheet>
          <Link to="/" className="min-w-0">
            <Brand size="sm" />
          </Link>
          <FlashFlowLink className="ml-auto" />
        </div>

        <main className="min-h-0 flex-1 overflow-hidden">{children}</main>
      </div>
    </div>
  );
}