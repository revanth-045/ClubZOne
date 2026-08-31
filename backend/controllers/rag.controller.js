import { retrieve, toContextBlock, getCorpus } from "../lib/rag.js";
import { answerWithContext, isClaudeEnabled } from "../lib/claude.js";

/**
 * Retrieval-only answer. Used when no model key is configured, or when the
 * model call fails — the student still gets the real, grounded information.
 */
const extractiveAnswer = (question, chunks) => {
  if (!chunks.length) {
    return "I couldn't find anything about that in ClubZone yet. Try browsing the clubs on the home page, or ask me about a specific club, event or post.";
  }

  const help = chunks.filter((c) => c.type === "help");
  const clubs = chunks.filter((c) => c.type === "club");
  const events = chunks.filter((c) => c.type === "event");
  const posts = chunks.filter((c) => c.type === "post");

  // A direct how-to match answers the question outright — no listing needed.
  if (help.length && help[0].score >= 0.9) {
    return help[0].text;
  }

  const lines = [`Here's what I found for "${question.trim()}":`];

  // Only lead with a how-to when it actually outranked the club data.
  if (help.length && chunks[0] === help[0]) {
    lines.push(`• ${help[0].text} [1]`);
  }

  clubs.slice(0, 3).forEach((c) => {
    // First sentence of the chunk is the generated "X is a club at…" line, so
    // show the club's own description instead.
    const blurb = c.text.split(". ").slice(1).join(". ").slice(0, 180) || c.text;
    lines.push(`• ${c.title} — ${blurb} [${chunks.indexOf(c) + 1}]`);
  });

  events.slice(0, 3).forEach((e) => {
    lines.push(`• ${e.title} (${e.clubName}) — ${e.phase} [${chunks.indexOf(e) + 1}]`);
  });

  posts.slice(0, 2).forEach((p) => {
    lines.push(`• Post: ${p.title} by ${p.clubName} [${chunks.indexOf(p) + 1}]`);
  });

  return lines.filter(Boolean).join("\n");
};

const sourceOf = (chunk) => ({
  id: chunk.id,
  type: chunk.type,
  title: chunk.title,
  clubName: chunk.clubName,
  link: chunk.link,
  score: chunk.score
});

export const ask = async (req, res) => {
  try {
    const question = String(req.body?.question || "").trim();
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!question) {
      return res.status(400).json({ message: "Please ask a question" });
    }

    if (question.length > 500) {
      return res.status(400).json({ message: "That question is a bit too long" });
    }

    const chunks = await retrieve(question, 6);
    const sources = chunks.map(sourceOf);

    if (!isClaudeEnabled()) {
      return res.status(200).json({
        answer: extractiveAnswer(question, chunks),
        sources,
        mode: "retrieval"
      });
    }

    try {
      const { text, model } = await answerWithContext({
        question,
        context: toContextBlock(chunks),
        history
      });

      return res.status(200).json({ answer: text, sources, mode: "rag", model });
    } catch (err) {
      console.error("Claude generation failed, using retrieval fallback:", err.message);
      return res.status(200).json({
        answer: extractiveAnswer(question, chunks),
        sources,
        mode: "retrieval",
        notice: "AI generation is unavailable right now — showing direct matches."
      });
    }
  } catch (err) {
    console.error("ask error:", err);
    res.status(500).json({ message: "The assistant is unavailable right now" });
  }
};

/** Status + starter prompts for the chat UI. */
export const status = async (_req, res) => {
  try {
    const { docs } = await getCorpus();

    res.status(200).json({
      enabled: true,
      generation: isClaudeEnabled() ? "claude" : "retrieval-only",
      indexedDocuments: docs.length,
      suggestions: [
        "Which clubs should I join if I like coding?",
        "What events are coming up this month?",
        "Tell me about the photography club",
        "How do I register for an event?"
      ]
    });
  } catch (err) {
    console.error("status error:", err);
    res.status(500).json({ message: "Failed to read assistant status" });
  }
};

/** Semantic-ish search box powering the "search everything" bar. */
export const search = async (req, res) => {
  try {
    const q = String(req.query.q || "").trim();
    if (!q) return res.status(200).json({ results: [] });

    const chunks = await retrieve(q, 8);
    res.status(200).json({ results: chunks.map(sourceOf) });
  } catch (err) {
    console.error("search error:", err);
    res.status(500).json({ message: "Search failed" });
  }
};
