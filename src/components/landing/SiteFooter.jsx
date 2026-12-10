import { Link } from "@tanstack/react-router";
import { Image } from "@/components/ui/image";
import { NOTEMASTER_LOCKUP } from "@/lib/brand-assets";

export default function SiteFooter() {
  return (
    <footer className="ff-container pb-14">
      <div className="relative overflow-hidden rounded-[28px] bg-foreground px-7 py-14 text-center md:px-16 md:py-20">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(50% 70% at 50% 0%, hsl(var(--flash) / 0.22), transparent 70%)",
          }}
        />
        <div className="relative">
          <h2 className="ff-display mx-auto max-w-xl text-[clamp(1.9rem,1.1rem+2.2vw,2.9rem)] text-background">
            Your next exam starts with one notebook.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-background/65">
            Free to start. Add a source and see the first cited answer in under a minute.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--flash))] px-5 py-3 text-sm font-semibold text-[hsl(var(--flash-foreground))] transition-transform hover:-translate-y-0.5"
          >
            Start free
          </Link>
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Image
            src={NOTEMASTER_LOCKUP}
            alt="NoteMaster by FlashFlow Study"
            fittingType="fit"
            className="h-20 w-20 object-contain"
          />
          <p className="mt-2 text-xs text-muted-foreground">
            For students who would rather understand than memorise.
          </p>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link to="/login" className="transition-colors hover:text-foreground">
            Sign in
          </Link>
          <Link to="/register" className="transition-colors hover:text-foreground">
            Create account
          </Link>
            <Link to="/terms" className="transition-colors hover:text-foreground">
            AI Terms
          </Link>
        </div>
      </div>
    </footer>
  );
}