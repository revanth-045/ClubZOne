import Club from "../models/club.model.js";
import Event from "../models/event.model.js";

/**
 * Lightweight retrieval layer for the ClubZone assistant.
 *
 * The corpus (clubs + events + posts) is small and changes slowly, so instead of
 * paying for a vector database we build an in-memory BM25 index and refresh it
 * on a short TTL. Retrieval is exact, explainable, and costs nothing — the LLM
 * is only used for the generation half of RAG.
 */

const CACHE_TTL_MS = 60 * 1000;
const K1 = 1.5; // BM25 term-frequency saturation
const B = 0.75; // BM25 length normalisation

const STOPWORDS = new Set(
  `a about all also am an and any are as at be been being best but by can could did
   do does doing done down each else even ever every few for from get give go good
   had has have having he her here hers him his how i if in into is it its just
   me more most much my no nor not now of off on once one only or other our out over
   own please said same she should show so some still such tell than that the their
   them then there these they this those through to too under until up us very want
   was we well were what when where which while who whom why will with within would
   you your yours club clubs join joining need`
    .split(/\s+/)
    .filter(Boolean)
);

let cache = { builtAt: 0, docs: [], index: null };

const tokenize = (text = "") =>
  String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    // Crude suffix stripping — good enough to match "events"/"event".
    .map((t) => t.replace(/(ies)$/, "y").replace(/(sses|ses|s)$/, (m) => (m === "s" ? "" : "s")));

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

const eventPhase = (event) => {
  const dayMs = 24 * 60 * 60 * 1000;
  const when = new Date(event.date).getTime();
  if (event.status === "completed" || when < Date.now() - dayMs) return "past";
  if (when <= Date.now() + dayMs) return "happening now";
  return "upcoming";
};

/**
 * Static how-to chunks. Questions about using ClubZone itself ("how do I
 * register?") have no answer anywhere in the database, so the corpus carries
 * the product knowledge alongside the club data.
 */
const HELP_DOCS = [
  {
    id: "help:register",
    type: "help",
    title: "Registering for an event",
    link: "/events",
    text: "To register for an event, open the Events page, choose the event you want and press Register. Fill in your name, email, phone, roll number, department and year, then submit. You need to be signed in to register. If the event is already full you are placed on the waitlist automatically, and you can see or cancel every booking from the My Registrations page."
  },
  {
    id: "help:likes",
    type: "help",
    title: "Liking posts",
    link: "/posts",
    text: "Every club post has a like button showing how many students liked it. Tap the heart to like or unlike a post. You must be signed in to like, and each student can like a post once. Sort the Posts feed by Most liked to see what the campus is enjoying."
  },
  {
    id: "help:account",
    type: "help",
    title: "Creating an account",
    link: "/signup",
    text: "Create a ClubZone account from the Sign Up page with your full name, college email and a password of at least six characters. Sign in from the Login page. Your session is remembered for seven days."
  },
  {
    id: "help:assistant",
    type: "help",
    title: "About the ClubZone assistant",
    link: "/",
    text: "The ClubZone assistant answers questions about clubs, events and posts by searching the live campus database and citing the entries it used. Ask it things like which club suits your interests, what is happening this week, or how to register for an event."
  },
  {
    id: "help:admin",
    type: "help",
    title: "Club admin tools",
    link: "/",
    text: "Club heads and vice heads with edit access can update their club profile, publish posts, create events and review who registered. Open your club page while signed in as an admin and use the Edit button."
  }
];

/** Turn each DB record into one retrievable, self-describing chunk. */
const buildDocuments = async () => {
  const [clubs, events] = await Promise.all([
    Club.find().select("clubname description aboutUs image").lean(),
    Event.find()
      .sort({ date: -1 })
      .limit(400)
      .populate("club", "clubname")
      .lean()
  ]);

  const docs = HELP_DOCS.map((doc) => ({ ...doc, indexText: `${doc.title} ${doc.text}` }));

  for (const club of clubs) {
    docs.push({
      id: `club:${club._id}`,
      type: "club",
      title: club.clubname,
      clubId: club._id.toString(),
      clubName: club.clubname,
      link: `/clubs/${club._id}`,
      // `text` is what the model reads; `indexText` is what BM25 scores. The
      // framing sentence helps the model but is identical across every club,
      // so keeping it out of the index stops it matching everything.
      indexText: [club.clubname, club.description, club.aboutUs]
        .filter(Boolean)
        .join(" "),
      text: [
        `${club.clubname} is a student club at Sreenidhi Institute of Science and Technology.`,
        club.description,
        club.aboutUs
      ]
        .filter(Boolean)
        .join(" ")
    });
  }

  for (const event of events) {
    const clubName = event.club?.clubname || "A club";
    const phase = eventPhase(event);

    if (event.eventType === "main") {
      docs.push({
        id: `event:${event._id}`,
        type: "event",
        title: event.title,
        clubId: event.club?._id?.toString(),
        clubName,
        date: event.date,
        phase,
        link: `/events/${event._id}`,
        indexText: [
          event.title,
          clubName,
          event.description,
          event.venue,
          phase === "upcoming" ? "upcoming" : "",
          (event.tags || []).join(" ")
        ]
          .filter(Boolean)
          .join(" "),
        text: [
          `${event.title} is a ${phase} event organised by ${clubName} on ${formatDate(event.date)}.`,
          event.venue ? `Venue: ${event.venue}.` : "",
          event.description,
          event.registrationOpen !== false && phase !== "past"
            ? "Registration is open for this event."
            : "",
          (event.tags || []).join(" ")
        ]
          .filter(Boolean)
          .join(" ")
      });
    } else {
      docs.push({
        id: `post:${event._id}`,
        type: "post",
        title: event.title,
        clubId: event.club?._id?.toString(),
        clubName,
        date: event.date,
        phase,
        likeCount: event.likeCount || 0,
        link: `/posts`,
        indexText: [event.title, clubName, event.description, (event.tags || []).join(" ")]
          .filter(Boolean)
          .join(" "),
        text: [
          `${clubName} posted "${event.title}" on ${formatDate(event.date)}.`,
          event.description,
          (event.tags || []).join(" ")
        ]
          .filter(Boolean)
          .join(" ")
      });
    }
  }

  return docs;
};

/** Classic BM25 over the document set. */
const buildIndex = (docs) => {
  const postings = new Map(); // term -> Map(docIdx -> termFreq)
  const lengths = new Array(docs.length).fill(0);

  docs.forEach((doc, idx) => {
    const tokens = tokenize(doc.indexText || doc.text);
    lengths[idx] = tokens.length;

    for (const term of tokens) {
      if (!postings.has(term)) postings.set(term, new Map());
      const row = postings.get(term);
      row.set(idx, (row.get(idx) || 0) + 1);
    }
  });

  const avgLength = lengths.reduce((a, b) => a + b, 0) / (lengths.length || 1);

  return { postings, lengths, avgLength, total: docs.length };
};

export const getCorpus = async ({ force = false } = {}) => {
  const fresh = Date.now() - cache.builtAt < CACHE_TTL_MS;
  if (!force && fresh && cache.index) return cache;

  const docs = await buildDocuments();
  cache = { builtAt: Date.now(), docs, index: buildIndex(docs) };
  return cache;
};

export const invalidateCorpus = () => {
  cache = { builtAt: 0, docs: [], index: null };
};

/**
 * Retrieve the top-k chunks for a question.
 * A small recency/upcoming boost is layered on top of the lexical score so that
 * "what's happening this week" surfaces future events rather than old ones.
 */
export const retrieve = async (question, k = 6) => {
  const { docs, index } = await getCorpus();
  if (!docs.length) return [];

  const terms = tokenize(question);
  if (!terms.length) return [];

  const wantsUpcoming = /\b(upcoming|next|soon|this week|this month|future|register|join)\b/i.test(
    question
  );
  const wantsPost = /\b(post|posts|feed|photo|update|recap)\b/i.test(question);

  const scores = new Map();
  const matchedTerms = new Map(); // docIdx -> Set(term)
  const distinctTerms = new Set(terms);

  for (const term of distinctTerms) {
    const row = index.postings.get(term);
    if (!row) continue;

    const idf = Math.log(1 + (index.total - row.size + 0.5) / (row.size + 0.5));

    for (const [docIdx, tf] of row) {
      const norm =
        tf * (K1 + 1) /
        (tf + K1 * (1 - B + B * (index.lengths[docIdx] / (index.avgLength || 1))));
      scores.set(docIdx, (scores.get(docIdx) || 0) + idf * norm);

      if (!matchedTerms.has(docIdx)) matchedTerms.set(docIdx, new Set());
      matchedTerms.get(docIdx).add(term);
    }
  }

  const ranked = [...scores.entries()]
    .map(([docIdx, score]) => {
      const doc = docs[docIdx];
      // Coverage: a doc that hits every query term beats one that happens to
      // share a single rare word ("photography events" shouldn't surface a club
      // whose only match is the word "event").
      const coverage = matchedTerms.get(docIdx).size / distinctTerms.size;
      let boost = 0.35 + 0.65 * coverage;

      if (wantsUpcoming && doc.phase === "upcoming") boost += 0.35;
      if (wantsUpcoming && doc.phase === "past") boost -= 0.2;
      if (wantsPost && doc.type === "post") boost += 0.2;
      if (doc.type === "club") boost += 0.1; // clubs answer the broadest questions

      return { doc, score: score * Math.max(0.2, boost) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, k);

  const top = ranked[0]?.score || 1;

  // Drop the long tail: a chunk scoring under a third of the best match is
  // usually a stopword coincidence, and feeding it to the model invites
  // confident answers about the wrong club.
  return ranked
    .map(({ doc, score }) => ({ ...doc, score: Number((score / top).toFixed(3)) }))
    .filter((chunk) => chunk.score >= 0.33);
};

/** Render retrieved chunks as the numbered context block sent to the model. */
export const toContextBlock = (chunks) =>
  chunks
    .map(
      (chunk, i) =>
        `[${i + 1}] (${chunk.type}${chunk.clubName ? ` · ${chunk.clubName}` : ""})\n${chunk.text}`
    )
    .join("\n\n");
