import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Flashcards({ cards }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  // The index belongs to one card set. When a new set arrives (compared by content, so a
  // refetch of the same cards keeps the place), go back to the first card, front side up.
  const cardSet = JSON.stringify(cards);
  const [shownSet, setShownSet] = useState(cardSet);
  if (shownSet !== cardSet) {
    setShownSet(cardSet);
    setIndex(0);
    setFlipped(false);
    // React renders again right away with the reset state; the old index may not exist here.
    return null;
  }

  if (!cards.length) {
    return <p className="text-sm text-muted-foreground">No cards were generated. Try again.</p>;
  }

  const card = cards[index];
  const go = (step) => {
    setFlipped(false);
    setIndex((current) => (current + step + cards.length) % cards.length);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-[12px] text-muted-foreground">
        <span>
          Card {index + 1} of {cards.length}
        </span>
        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setIndex(0);
          }}
          className="flex items-center gap-1 rounded-sm hover:text-foreground focus-visible:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        >
          <RotateCcw className="h-3 w-3" />
          Start over
        </button>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        className="flex min-h-[190px] w-full flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-6 py-8 text-center transition-colors hover:border-foreground/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          {flipped ? "Back" : "Front"}
        </span>
        <span className="font-display text-2xl leading-snug text-foreground">
          {flipped ? card.back : card.front}
        </span>
        <span className="text-[11px] text-muted-foreground">Tap to flip</span>
      </button>

      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={() => go(-1)} className="gap-1">
          <ChevronLeft className="h-4 w-4" />
          Previous
        </Button>
        <Button variant="outline" size="sm" onClick={() => go(1)} className="gap-1">
          Next
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}