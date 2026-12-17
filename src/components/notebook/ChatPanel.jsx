import { useEffect, useRef, useState } from "react";
import { askNotebook } from "@/lib/notebook-fns";
import Markdown from "@/components/notebook/Markdown";
import { Button } from "@/components/ui/button";
import { ArrowUp, Loader2, Sparkles } from "lucide-react";

const SUGGESTIONS = [
  "Summarise the key points of this notebook",
  "What is most likely to be examined?",
  "Explain the hardest idea here in simple terms",
];

export default function ChatPanel({ notebookId, sources, messages, onAppend }) {
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  // Read out by screen readers when a reply arrives; cleared on each send so the same text
  // is announced again for the next reply.
  const [announcement, setAnnouncement] = useState("");
  const scrollRef = useRef(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages.length, sending]);

  const send = async (raw) => {
    const question = (raw ?? input).trim();
    if (!question || sending) return;
    setInput("");
    setError("");
    setAnnouncement("");
    setSending(true);
    onAppend({ id: `pending-${Date.now()}`, role: "user", content: question, citations: [] });
    try {
      const reply = await askNotebook({ data: { notebookId, question } });
      onAppend(reply);
      setAnnouncement("NoteMaster answered. The reply is at the end of the chat.");
    } catch (err) {
      setError(err?.message || "That answer did not come back. Try again.");
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3">
        <p className="text-[13px] font-semibold text-foreground">Chat</p>
        <p className="text-[11px] text-muted-foreground">
          {sources.length ? `Grounded in ${sources.length} sources` : "Add a source to begin"}
        </p>
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
        {!messages.length && (
          <div className="mx-auto max-w-md py-6 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl bg-foreground">
              <Sparkles className="h-5 w-5 text-[hsl(var(--flash))]" strokeWidth={1.8} />
            </span>
            <h3 className="mt-4 font-display text-2xl text-foreground">Ask your sources</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              Answers come with the passage they came from, so you can check the line instead of
              trusting it.
            </p>
            <div className="mt-5 space-y-1.5">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => send(suggestion)}
                  disabled={!sources.length}
                  className="w-full rounded-lg border border-border bg-card px-3 py-2 text-left text-[12.5px] text-foreground transition-colors hover:border-foreground/25 disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mx-auto max-w-2xl space-y-5">
          {messages.map((message) =>
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-md bg-foreground px-3.5 py-2 text-[13px] leading-relaxed text-background">
                  {message.content}
                </p>
              </div>
            ) : (
              <div key={message.id}>
                <p className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <Sparkles className="h-3 w-3" strokeWidth={2} />
                  NoteMaster
                </p>
                <Markdown>{message.content}</Markdown>
                <p className="mt-1.5 text-[10.5px] text-muted-foreground">
                  AI-generated, check against your source.
                </p>
                {!!message.citations?.length && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {message.citations.map((citation, index) => (
                      <span
                        key={`${message.id}-${index}`}
                        title={citation.quote}
                        className="max-w-full truncate rounded-full border border-border bg-card px-2 py-0.5 text-[10.5px] text-muted-foreground"
                      >
                        <span className="font-semibold text-foreground">
                          {citation.source_index ?? index + 1}
                        </span>{" "}
                        ·{" "}
                        {citation.source_title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}

          {sending && (
            <p className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Reading your sources…
            </p>
          )}

          {error && (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-[12.5px] text-destructive">
              {error}
            </p>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-border p-3">
        <div className="mx-auto flex max-w-2xl items-end gap-2 rounded-xl border border-border bg-card p-1.5 focus-within:border-foreground/30">
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            rows={1}
            aria-label="Question for your sources"
            placeholder={sources.length ? "Ask your sources…" : "Add a source first…"}
            disabled={!sources.length || sending}
            className="max-h-32 min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-60"
          />
          <Button
            size="icon"
            className="h-8 w-8 shrink-0 rounded-lg"
            onClick={() => send()}
            disabled={!input.trim() || sending || !sources.length}
            aria-label="Send question"
          >
            <ArrowUp className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}