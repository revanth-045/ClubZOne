import api from "./api";
import { DEMO_CLUBS, DEMO_EVENTS, DEMO_POSTS, DEMO_MEMBERS } from "../data/demo";

/**
 * Data layer for the whole app.
 *
 * Every read falls back to the bundled demo dataset when the backend can't be
 * reached, so the UI is never a blank page during development or a demo. Writes
 * (like, register, auth) never fall back — they fail loudly, because pretending
 * a write succeeded would be a lie.
 */

let offline = false;
const listeners = new Set();

export const isOffline = () => offline;

export const onConnectivityChange = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

const setOffline = (value) => {
  if (offline === value) return;
  offline = value;
  listeners.forEach((fn) => fn(offline));
};

/** A failure to reach the server at all — as opposed to a 4xx/5xx answer. */
const isUnreachable = (error) =>
  !error.response ||
  error.code === "ERR_NETWORK" ||
  error.code === "ECONNABORTED" ||
  error.response.status >= 502;

const read = async (request, fallback) => {
  try {
    const { data } = await request();
    setOffline(false);
    return data;
  } catch (error) {
    if (isUnreachable(error)) {
      setOffline(true);
      return typeof fallback === "function" ? fallback() : fallback;
    }
    throw error;
  }
};

export const readErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || error?.message || fallback;

/* ------------------------------------------------------------------ clubs */

export const getClubs = () =>
  read(
    () => api.get("/club/clubs"),
    () => DEMO_CLUBS.map((c) => ({ ...c, clubId: c._id }))
  ).then((clubs) => clubs.map((c) => ({ ...c, _id: c._id || c.clubId })));

export const getClubDetails = (clubId) =>
  read(
    () => api.get(`/club/${clubId}`),
    () => {
      const club = DEMO_CLUBS.find((c) => c._id === clubId) || DEMO_CLUBS[0];
      return {
        club: { ...club, ...DEMO_MEMBERS },
        events: DEMO_EVENTS.filter((e) => e.club._id === club._id && e.status !== "completed"),
        completedMainEvents: DEMO_EVENTS.filter(
          (e) => e.club._id === club._id && e.status === "completed"
        )
      };
    }
  );

export const getClubMembers = (clubId) =>
  read(() => api.get(`/club/${clubId}/members`), () => DEMO_MEMBERS);

/* ------------------------------------------------------------------ posts */

export const getPosts = ({ page = 1, limit = 12, club, sort = "recent", q } = {}) =>
  read(
    () => api.get("/posts", { params: { page, limit, club, sort, q } }),
    () => {
      let posts = [...DEMO_POSTS];
      if (club) posts = posts.filter((p) => p.club._id === club);
      if (q) {
        const needle = q.toLowerCase();
        posts = posts.filter(
          (p) =>
            p.title.toLowerCase().includes(needle) ||
            p.description.toLowerCase().includes(needle)
        );
      }
      if (sort === "popular") posts.sort((a, b) => b.likeCount - a.likeCount);
      const start = (page - 1) * limit;
      const slice = posts.slice(start, start + limit);
      return {
        posts: slice,
        page,
        limit,
        total: posts.length,
        hasMore: start + limit < posts.length
      };
    }
  );

export const toggleLike = async (postId) => {
  const { data } = await api.post(`/posts/${postId}/like`);
  return data;
};

/* ----------------------------------------------------------------- events */

export const getEvents = ({ scope = "upcoming", club, limit = 50 } = {}) =>
  read(
    () => api.get("/events", { params: { scope, club, limit } }),
    () => {
      const past = (e) => new Date(e.date).getTime() < Date.now() - 86400000;
      let events = DEMO_EVENTS.filter((e) =>
        scope === "past" ? past(e) : scope === "all" ? true : !past(e)
      );
      if (club) events = events.filter((e) => e.club._id === club);
      events.sort((a, b) =>
        scope === "past"
          ? new Date(b.date) - new Date(a.date)
          : new Date(a.date) - new Date(b.date)
      );
      return events.slice(0, limit);
    }
  );

export const getEvent = (eventId) =>
  read(
    () => api.get(`/events/${eventId}`),
    () => DEMO_EVENTS.find((e) => e._id === eventId) || null
  );

/* ---------------------------------------------------------- registrations */

export const registerForEvent = async (eventId, payload) => {
  const { data } = await api.post(`/registrations/events/${eventId}`, payload);
  return data;
};

export const getMyRegistrations = () =>
  read(() => api.get("/registrations/me"), () => []);

export const cancelRegistration = async (registrationId) => {
  const { data } = await api.delete(`/registrations/${registrationId}`);
  return data;
};

/* -------------------------------------------------------------------- ai */

export const askAssistant = async (question, history = []) => {
  const { data } = await api.post("/ai/ask", { question, history });
  return data;
};

export const getAssistantStatus = () =>
  read(
    () => api.get("/ai/status"),
    () => ({
      enabled: false,
      generation: "offline",
      indexedDocuments: 0,
      suggestions: [
        "Which clubs should I join if I like coding?",
        "What events are coming up this month?",
        "Tell me about the photography club",
        "How do I register for an event?"
      ]
    })
  );

export const searchEverything = (q) =>
  read(() => api.get("/ai/search", { params: { q } }), () => ({ results: [] }));

/* ------------------------------------------------------------------ auth */

export const login = async (email, password) => {
  const { data } = await api.post("/auth/login", { email, password });
  return data;
};

export const signup = async (fullName, email, password, role) => {
  const { data } = await api.post("/auth/signup", { fullName, email, password, role });
  return data;
};

export const logout = async () => {
  const { data } = await api.post("/auth/logout");
  return data;
};

export const checkAuth = async () => {
  try {
    const { data } = await api.get("/auth/me");
    setOffline(false);
    return data;
  } catch (error) {
    if (isUnreachable(error)) setOffline(true);
    return null; // 401 simply means "not signed in"
  }
};
