const STEPS = [
  {
    n: "01",
    title: "Add your sources",
    body: "Upload a PDF, paste a link, or drop in your own notes. A notebook can hold as many as you need.",
  },
  {
    n: "02",
    title: "Ask anything",
    body: "NoteMaster answers from the sources and shows the passage it used. No more re-reading to check.",
  },
  {
    n: "03",
    title: "Study what it builds",
    body: "Generate the guide, flashcards, quiz or audio overview — all from the same material.",
  },
];

export default function Steps() {
  return (
    <section id="how" className="ff-container scroll-mt-10 py-20 md:scroll-mt-0 md:py-28">
      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-start md:gap-16">
        <div>
          <p className="ff-eyebrow">How it works</p>
          <h2 className="ff-display mt-4 text-[clamp(2rem,1.1rem+2.4vw,3.2rem)] text-foreground">
            Three steps to a finished study set.
          </h2>
        </div>

        <ol className="divide-y divide-border border-t border-border">
          {STEPS.map(({ n, title, body }) => (
            <li key={n} className="flex gap-5 py-6 first:pt-6">
              <span className="font-mono text-xs text-muted-foreground">{n}</span>
              <div>
                <h3 className="text-[16px] font-semibold text-foreground">{title}</h3>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted-foreground">{body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}