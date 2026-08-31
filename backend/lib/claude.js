/**
 * Thin wrapper around the Anthropic SDK for the ClubZone assistant.
 *
 * The assistant is designed to degrade gracefully: without ANTHROPIC_API_KEY the
 * app still answers from retrieval alone (see rag.controller.js), so nothing in
 * the product breaks when the key is absent.
 */

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5";

let clientPromise = null;

export const isClaudeEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);

const getClient = async () => {
  if (!clientPromise) {
    clientPromise = import("@anthropic-ai/sdk")
      .then(({ default: Anthropic }) => new Anthropic())
      .catch((err) => {
        console.warn("Anthropic SDK unavailable:", err.message);
        return null;
      });
  }
  return clientPromise;
};

const SYSTEM_PROMPT = `You are the ClubZone campus assistant for Sreenidhi Institute of Science and Technology.

You help students discover clubs, events and posts. Answer ONLY from the numbered CONTEXT passages the user message provides.

Rules:
- If the context does not contain the answer, say so plainly and suggest what the student could browse instead. Never invent a club, event, date or venue.
- Cite the passages you used with their bracket numbers, e.g. [1] or [2][3].
- Be warm and concise: 2-4 sentences, or a short bullet list when comparing several clubs or events.
- Dates in the context are already formatted — repeat them as written.
- If a student asks how to register, tell them to open the event and use the Register button.`;

/**
 * Answer a question given retrieved context.
 * Returns { text, model, usage } or throws for the caller to fall back on.
 */
export const answerWithContext = async ({ question, context, history = [] }) => {
  const client = await getClient();
  if (!client) throw new Error("Anthropic client unavailable");

  const messages = [
    ...history
      .slice(-6)
      .filter((m) => m?.content && (m.role === "user" || m.role === "assistant"))
      .map((m) => ({ role: m.role, content: String(m.content).slice(0, 4000) })),
    {
      role: "user",
      content: `CONTEXT:\n${context || "(no matching passages)"}\n\nQUESTION: ${question}`
    }
  ];

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    thinking: { type: "adaptive" },
    output_config: { effort: "low" },
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    messages
  });

  if (response.stop_reason === "refusal") {
    throw new Error("The assistant declined to answer that question.");
  }

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n")
    .trim();

  if (!text) throw new Error("Empty response from the model");

  return { text, model: response.model, usage: response.usage };
};
