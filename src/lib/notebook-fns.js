import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { canonicalUrl, countWords, extractArticle, pageTitle } from "@/lib/link-extract";
import { selectPassages } from "@/lib/passages";

const MAX_SOURCE_CHARS = 40000;
const MAX_CONTEXT_CHARS = 30000;
const LINK_MAX_WORDS = 20000;
const LINK_MAX_CHARS = 150000;
const MIN_LINK_WORDS = 60;
const FETCH_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36";

/* ---------------------------------------------------------------- */
/* helpers (pure)                                                    */
/* ---------------------------------------------------------------- */

async function fetchPage(url) {
  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: {
        "User-Agent": FETCH_UA,
        Accept: "text/html,application/xhtml+xml",
        "Accept-Language": "en-GB,en;q=0.9",
      },
    });
    if (!response.ok) return null;
    return (await response.text()).slice(0, 900000);
  } catch {
    return null;
  }
}

// Client-rendered pages come back as an empty shell; a snapshot usually has the rendered text.
async function fetchSnapshot(url) {
  try {
    const lookup = await fetch(
      `https://archive.org/wayback/available?url=${encodeURIComponent(url)}`,
      { headers: { Accept: "application/json" } },
    );
    if (!lookup.ok) return null;
    const data = await lookup.json();
    const snapshot = data?.archived_snapshots?.closest?.url;
    if (!snapshot) return null;
    return await fetchPage(snapshot);
  } catch {
    return null;
  }
}

const NO_LINK_TEXT =
  "We couldn't find any readable text on that page — it probably loads its content in the browser. Add the PDF instead, or paste the text in.";

function contextBlock(sources) {
  let budget = MAX_CONTEXT_CHARS;
  const blocks = [];
  sources.forEach((source, index) => {
    if (budget <= 0) return;
    const body = (source.content || "").slice(0, Math.min(budget, 12000));
    budget -= body.length;
    blocks.push(`[S${index + 1}] ${source.title} (${source.kind})\n${body}`);
  });
  return blocks.join("\n\n---\n\n");
}

const GROUNDING = `You are NoteMaster, a study assistant that works strictly from a student's own sources.

Rules:
- Use ONLY the numbered sources below. Never add outside facts, and never guess.
- If the sources do not cover something, say so plainly and suggest what to add.
- Write clean markdown: short paragraphs, bullet lists, bold for key terms. No preamble like "Sure, here is".
- Cite factual claims with the source number in square brackets, e.g. [S2].`;

const ARTIFACT_TASKS = {
  study_guide: `Write a study guide for this notebook:
1. A 2-3 sentence overview of what the material covers.
2. "Key concepts" — the 6-9 most important ideas, each with a one-line explanation.
3. "Review questions" — 5 questions with concise answers underneath.
Use markdown headings and bullets. 400-650 words.`,
  faq: `Write 8 frequently asked questions a student would ask about this material, each followed by a concise, source-grounded answer (2-3 sentences). Format each as a bold question line, then the answer. Markdown, no other preamble.`,
  timeline: `Extract the key events, dates and developments from the sources and present them as a chronological markdown list, earliest first, each entry starting with the date or period in bold. If the material is not chronological, order it by logical progression and note that in one line at the top.`,
  briefing: `Write a one-page briefing document on this material:
- "The short version" — the central argument in 3 sentences.
- "What matters" — the 4-6 most important facts as bullets.
- "Most likely to be examined" — 3 points, each with a line on why.
Markdown, 350-500 words.`,
  flashcards: `Create 12 flashcards covering the most important facts, terms and definitions in this material. Each card has a short question or term on the front and a concise answer of no more than 20 words on the back. Vary the difficulty; no duplicates.`,
  quiz: `Create 8 multiple-choice questions that can be answered from the sources. Each question has exactly 4 options, one correct answer index (0-3), and a one-sentence explanation of why that answer is right. Mix recall and understanding questions.`,
};

const MARKDOWN_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string", description: "Short title for this output" },
    content: { type: "string", description: "Markdown body" },
  },
  required: ["title", "content"],
};

const CHAT_SCHEMA = {
  type: "object",
  properties: {
    answer: { type: "string", description: "Markdown answer with [S1] style citation markers" },
    citations: {
      type: "array",
      description: "One entry per source actually used",
      items: {
        type: "object",
        properties: {
          source_index: { type: "number", description: "1-based source number used in the answer" },
          quote: { type: "string", description: "Exact short quote supporting the claim" },
        },
        required: ["source_index", "quote"],
      },
    },
  },
  required: ["answer", "citations"],
};

const FLASHCARD_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    cards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          front: { type: "string" },
          back: { type: "string" },
        },
        required: ["front", "back"],
      },
    },
  },
  required: ["title", "cards"],
};

const QUIZ_SCHEMA = {
  type: "object",
  properties: {
    title: { type: "string" },
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: { type: "array", items: { type: "string" } },
          answer_index: { type: "number" },
          explanation: { type: "string" },
        },
        required: ["question", "options", "answer_index", "explanation"],
      },
    },
  },
  required: ["title", "questions"],
};

/* ---------------------------------------------------------------- */
/* one output per kind, one run per request                          */
/* ---------------------------------------------------------------- */

const ARTIFACT_LABELS = {
  study_guide: "Study guide",
  faq: "FAQ",
  timeline: "Timeline",
  briefing: "Briefing",
  flashcards: "Flashcards",
  quiz: "Quiz",
  audio: "Audio overview",
};

const DAILY_GENERATION_LIMIT = 10;
const IDEMPOTENCY_MS = 60_000;
const STALE_RUN_MS = 180_000;
const AUDIO_MAX_CHARS = 2700; // ~450 words, about three minutes spoken

const AUDIO_SCHEMA = {
  type: "object",
  properties: {
    script: { type: "string", description: "Spoken script, 380-430 words of plain prose" },
  },
  required: ["script"],
};

const AUDIO_TASK = `Write a spoken walkthrough of this material, as if talking a student through it on a walk.
- 380-430 words, plain prose only: no markdown, no headings, no bullets, no stage directions.
- Open by naming what the material covers, move through the three or four most important ideas, then close with the one thing to remember.
- Do not read out citation markers.`;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

async function artifactsOfKind(base44, notebookId, kind) {
  const page = await base44.entities.Artifact.filter(
    { notebook_id: notebookId, kind },
    { sort: "-created_date", limit: 25 },
  );
  return page.items || [];
}

// A failed run must not leave an empty output behind, and must not destroy a
// good earlier version either.
async function failRun(base44, target) {
  try {
    if (target.content || target.data?.url) {
      await base44.entities.Artifact.update(target.id, { status: "done" });
    } else {
      await base44.entities.Artifact.delete(target.id);
    }
  } catch {
    // Nothing to clean up.
  }
}

async function discardArtifacts(base44, ids) {
  for (const id of ids) {
    try {
      await base44.entities.Artifact.delete(id);
    } catch {
      // Already gone — another request cleaned it up.
    }
  }
}

// Returns { reuse } when a saved or in-flight output should be handed back,
// or { target } when this request owns the run.
async function claimRun(base44, notebookId, kind, force) {
  const found = await artifactsOfKind(base44, notebookId, kind);
  const [current, ...duplicates] = found;
  if (duplicates.length) await discardArtifacts(base44, duplicates.map((item) => item.id));

  if (current) {
    const startedAt = Date.parse(current.generated_at || current.created_date) || 0;
    const age = Date.now() - startedAt;
    if (current.status === "running" && age < STALE_RUN_MS) return { reuse: current };
    const retryable = current.status === "running" || current.status === "failed";
    if (!retryable) {
      if (!force) return { reuse: current };
      if (age < IDEMPOTENCY_MS) return { reuse: current };
    }
  }

  const notebook = await base44.entities.Notebook.get(notebookId);
  const day = todayKey();
  const usedToday = notebook.gen_day === day ? Number(notebook.gen_count || 0) : 0;
  if (usedToday >= DAILY_GENERATION_LIMIT) {
    throw new Error(
      `This notebook has used its ${DAILY_GENERATION_LIMIT} generations for today. Open a saved output to reuse it, or try again tomorrow.`,
    );
  }
  await base44.entities.Notebook.update(notebookId, { gen_day: day, gen_count: usedToday + 1 });

  const running = { status: "running", generated_at: new Date().toISOString() };
  if (current) {
    const target = await base44.entities.Artifact.update(current.id, running);
    return { target };
  }

  const created = await base44.entities.Artifact.create({
    notebook_id: notebookId,
    kind,
    title: ARTIFACT_LABELS[kind] || "Output",
    content: "",
    data: {},
    ...running,
  });

  // Two clicks a moment apart can both reach this point; the earliest record wins.
  const settled = await artifactsOfKind(base44, notebookId, kind);
  const winner = settled[settled.length - 1];
  if (winner && winner.id !== created.id) {
    await discardArtifacts(base44, [created.id, ...settled.slice(0, -1).map((item) => item.id)]);
    return { reuse: winner };
  }
  return { target: created };
}

async function loadSources(base44, notebookId) {
  await base44.entities.Notebook.get(notebookId);
  const page = await base44.entities.Source.filter(
    { notebook_id: notebookId },
    { sort: "created_date", limit: 40 },
  );
  return page.items || [];
}

/* ---------------------------------------------------------------- */
/* add sources                                                       */
/* ---------------------------------------------------------------- */

export const addLinkSource = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ notebookId: z.string().min(1), url: z.string().min(6).max(2000) }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    await base44.entities.Notebook.get(data.notebookId);

    let raw = data.url.trim();
    if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;

    const html = await fetchPage(raw);
    if (!html) {
      throw new Error("That page would not load. Check the link, or add the PDF instead, or paste the text in.");
    }

    const canonical = canonicalUrl(html, raw);
    let article = extractArticle(html, LINK_MAX_WORDS);
    let sourceHtml = html;

    if (article.words < MIN_LINK_WORDS) {
      const snapshot = await fetchSnapshot(canonical);
      if (snapshot) {
        const fromSnapshot = extractArticle(snapshot, LINK_MAX_WORDS);
        if (fromSnapshot.words > article.words) {
          article = fromSnapshot;
          sourceHtml = snapshot;
        }
      }
    }

    const text = article.text.slice(0, LINK_MAX_CHARS).trim();
    if (article.words < MIN_LINK_WORDS || text.length < 400) throw new Error(NO_LINK_TEXT);

    return base44.entities.Source.create({
      notebook_id: data.notebookId,
      title: pageTitle(sourceHtml, canonical.replace(/^https?:\/\//, "").slice(0, 90)),
      kind: "link",
      url: canonical,
      content: text,
      char_count: text.length,
      word_count: countWords(text),
    });
  });

export const addFileSource = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      notebookId: z.string().min(1),
      fileUri: z.string().min(1),
      filename: z.string().min(1).max(200),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const user = context.user;

    // Validate that the file belongs to this notebook before extracting
    // This prevents unauthorized file access via asServiceRole
    // The file URL must contain the notebook ID to ensure proper ownership
    if (!data.fileUri.includes(data.notebookId)) {
      throw new Error("File must be uploaded to this notebook");
    }

    // Also verify the file belongs to the current user by checking user ID in file URI
    // In Base44, uploaded files are stored in user-specific paths
    if (user && !data.fileUri.includes(user.id)) {
      throw new Error("File must be uploaded by the current user");
    }

    await base44.entities.Notebook.get(data.notebookId);

    const result = await base44.asServiceRole.integrations.Core.ExtractDataFromUploadedFile({
      file_url: data.fileUri,
      json_schema: {
        type: "object",
        properties: {
          text: { type: "string", description: "All readable text from the document, in order" },
        },
        required: ["text"],
      },
    });

    const text = String(result?.output?.text || "").slice(0, MAX_SOURCE_CHARS);
    if (text.trim().length < 40) {
      throw new Error("No readable text was found in that file. Scanned images need to be pasted as text.");
    }

    return base44.entities.Source.create({
      notebook_id: data.notebookId,
      title: data.filename.replace(/\.[a-z0-9]+$/i, "").slice(0, 140),
      kind: /\.pdf$/i.test(data.filename) ? "pdf" : "file",
      content: text,
      char_count: text.length,
      word_count: countWords(text),
    });
  });

/* ---------------------------------------------------------------- */
/* grounded chat                                                     */
/* ---------------------------------------------------------------- */

export const askNotebook = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      notebookId: z.string().min(1),
      question: z.string().min(1).max(2000),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const sources = await loadSources(base44, data.notebookId);
    if (!sources.length) throw new Error("Add a source first — NoteMaster answers only from your notebook.");

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `${GROUNDING}

Sources:
${contextBlock(sources)}

Question: ${data.question}

Answer the question above. For each source you actually use, add an entry to citations with its number and the exact quote you relied on.`,
      response_json_schema: CHAT_SCHEMA,
    });

    const citations = (result?.citations || [])
      .map((citation) => {
        const source = sources[Number(citation.source_index) - 1];
        if (!source) return null;
        return {
          source_id: source.id,
          source_title: source.title,
          source_index: Number(citation.source_index),
          quote: String(citation.quote || "").slice(0, 400),
        };
      })
      .filter(Boolean);

    await base44.entities.Message.create({
      notebook_id: data.notebookId,
      role: "user",
      content: data.question,
    });

    return base44.entities.Message.create({
      notebook_id: data.notebookId,
      role: "assistant",
      content: String(result?.answer || "").trim() || "I could not find an answer in these sources.",
      citations,
    });
  });

/* ---------------------------------------------------------------- */
/* studio artifacts                                                  */
/* ---------------------------------------------------------------- */

export const generateArtifact = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      notebookId: z.string().min(1),
      kind: z.enum(["study_guide", "faq", "timeline", "briefing", "flashcards", "quiz"]),
      force: z.boolean().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const sources = await loadSources(base44, data.notebookId);
    if (!sources.length) throw new Error("Add at least one source before generating study material.");

    const claim = await claimRun(base44, data.notebookId, data.kind, !!data.force);
    if (claim.reuse) return { artifact: claim.reuse, reused: true };

    const isCards = data.kind === "flashcards";
    const isQuiz = data.kind === "quiz";

    try {
      // Exactly one model call per output, answered straight into a strict schema.
      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `${GROUNDING}

Sources:
${selectPassages(sources)}

Task: ${ARTIFACT_TASKS[data.kind]}`,
        response_json_schema: isCards ? FLASHCARD_SCHEMA : isQuiz ? QUIZ_SCHEMA : MARKDOWN_SCHEMA,
      });

      const artifact = await base44.entities.Artifact.update(claim.target.id, {
        status: "done",
        title: String(result?.title || "").trim() || ARTIFACT_LABELS[data.kind],
        content: isCards || isQuiz ? "" : String(result?.content || ""),
        data: isCards ? { cards: result?.cards || [] } : isQuiz ? { questions: result?.questions || [] } : {},
      });
      return { artifact, reused: false };
    } catch (error) {
      await failRun(base44, claim.target);
      throw error;
    }
  });

export const generateAudioOverview = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ notebookId: z.string().min(1), force: z.boolean().optional() }))
  .handler(async ({ data, context }) => {
    const base44 = context.getBase44();
    const sources = await loadSources(base44, data.notebookId);
    if (!sources.length) throw new Error("Add at least one source before generating an audio overview.");

    const claim = await claimRun(base44, data.notebookId, "audio", !!data.force);
    if (claim.reuse) return { artifact: claim.reuse, reused: true };

    try {
      // One model call for the script; speech synthesis is billed by character,
      // so the script is capped at ~450 words rather than asked for politely.
      const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `${GROUNDING}

Sources:
${selectPassages(sources)}

Task: ${AUDIO_TASK}`,
        response_json_schema: AUDIO_SCHEMA,
      });

      const text = String(result?.script || "").trim().slice(0, AUDIO_MAX_CHARS);
      if (!text) throw new Error("The overview could not be written. Try again.");

      const speech = await base44.asServiceRole.integrations.Core.GenerateSpeech({
        text,
        voice: "river",
      });

      const artifact = await base44.entities.Artifact.update(claim.target.id, {
        status: "done",
        title: "Audio overview",
        content: text,
        data: { url: speech?.url || "" },
      });
      return { artifact, reused: false };
    } catch (error) {
      await failRun(base44, claim.target);
      throw error;
    }
  });