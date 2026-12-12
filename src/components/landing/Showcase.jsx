import { BadgeCheck, MessagesSquare, NotebookPen } from "lucide-react";
import NotebookMock from "@/components/landing/NotebookMock";

const POINTS = [
  {
    icon: MessagesSquare,
    title: "Grounded chat",
    body: "Ask in plain English. Answers stay inside the material you uploaded — nothing invented.",
  },
  {
    icon: BadgeCheck,
    title: "Inline citations",
    body: "Every claim carries the source and passage behind it, so you can check the line yourself.",
  },
  {
    icon: NotebookPen,
    title: "Notes that stay put",
    body: "Save any answer as a note and it lives beside your sources, ready before the exam.",
  },
];

export default function Showcase() {
  return (
    <section id="workspace" className="ff-container scroll-mt-10 py-20 md:scroll-mt-0 md:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div>
          <p className="ff-eyebrow">Grounded by design</p>
          <h2 className="ff-display mt-4 text-[clamp(2rem,1.1rem+2.4vw,3.2rem)] text-foreground">
            Every answer points back to the page it came from.
          </h2>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted-foreground">
            A notebook holds your sources and the conversation about them. NoteMaster reads the
            material first, so a reply is never a guess — it is a citation you can open.
          </p>

          <ul className="mt-9 space-y-6">
            {POINTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-card">
                  <Icon className="h-4 w-4 text-foreground" strokeWidth={1.7} />
                </span>
                <div>
                  <p className="text-[15px] font-semibold text-foreground">{title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:pl-4">
          <NotebookMock />
        </div>
      </div>
    </section>
  );
}