import { Headphones, Layers, ListChecks, Sparkles } from "lucide-react";

const OUTPUTS = [
  {
    icon: Sparkles,
    title: "Study guide",
    body: "A structured summary of the notebook, ordered the way the course builds it.",
    preview: (
      <div className="space-y-1.5">
        {[92, 76, 84, 58].map((w, i) => (
          <div key={i} className="h-1.5 rounded-full bg-foreground/12" style={{ width: `${w}%` }} />
        ))}
        <div className="pt-1">
          <div className="h-1.5 w-1/3 rounded-full bg-[hsl(var(--flash))]" />
        </div>
        {[70, 88, 46].map((w, i) => (
          <div key={i} className="h-1.5 rounded-full bg-foreground/12" style={{ width: `${w}%` }} />
        ))}
      </div>
    ),
  },
  {
    icon: Layers,
    title: "Flashcards",
    body: "Front-and-back cards pulled from your own material, ready to drill.",
    preview: (
      <div className="relative h-full">
        <div className="absolute inset-x-2 top-2 h-14 rounded-lg border border-border bg-background" />
        <div className="absolute inset-x-0 top-5 rounded-lg border border-foreground/15 bg-card p-2 shadow-sm">
          <p className="text-[8px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Front
          </p>
          <p className="mt-1 text-[10px] font-medium leading-tight text-foreground">
            What was a timar?
          </p>
        </div>
      </div>
    ),
  },
  {
    icon: ListChecks,
    title: "Quiz",
    body: "Multiple choice with an explanation for every answer you get wrong.",
    preview: (
      <div className="space-y-1.5">
        {["A land grant for cavalry", "A tax on merchants", "A frontier fortress"].map((option, i) => (
          <div
            key={option}
            className={`flex items-center gap-1.5 rounded-md border px-1.5 py-1 text-[8px] ${
              i === 0
                ? "border-foreground/20 bg-[hsl(var(--flash))]/40 text-foreground"
                : "border-border text-muted-foreground"
            }`}
          >
            <span className="grid h-2.5 w-2.5 place-items-center rounded-full border border-current text-[6px]">
              {i === 0 ? "✓" : ""}
            </span>
            {option}
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: Headphones,
    title: "Audio overview",
    body: "A spoken walkthrough of the notebook you can listen to on the way in.",
    preview: (
      <div className="flex h-full items-end gap-[3px]">
        {[40, 68, 30, 88, 54, 72, 36, 92, 60, 44, 76, 28, 84, 50, 66].map((h, i) => (
          <span
            key={i}
            className={`w-full rounded-full ${i < 9 ? "bg-foreground" : "bg-foreground/20"}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    ),
  },
];

export default function StudioGrid() {
  return (
    <section id="studio" className="scroll-mt-10 border-y border-border bg-secondary/40 py-20 md:scroll-mt-0 md:py-28">
      <div className="ff-container">
        <div className="mx-auto max-w-2xl text-center">
          <p className="ff-eyebrow">Studio</p>
          <h2 className="ff-display mt-4 text-[clamp(2rem,1.1rem+2.4vw,3.2rem)] text-foreground">
            Studio does the studying with you.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
            One click per output. Everything is generated from your sources, not a generic syllabus.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {OUTPUTS.map(({ icon: Icon, title, body, preview }) => (
            <article
              key={title}
              className="group flex flex-col rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-[0_24px_50px_-40px_rgba(26,24,21,0.6)]"
            >
              <div className="h-[74px] overflow-hidden rounded-lg bg-secondary/70 p-2.5">{preview}</div>
              <div className="mt-4 flex items-center gap-2">
                <Icon className="h-4 w-4 text-foreground" strokeWidth={1.7} />
                <h3 className="text-[15px] font-semibold text-foreground">{title}</h3>
              </div>
              <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}