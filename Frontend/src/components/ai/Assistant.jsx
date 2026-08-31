import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  SparklesIcon,
  XMarkIcon,
  PaperAirplaneIcon
} from "@heroicons/react/24/outline";
import { askAssistant, getAssistantStatus, readErrorMessage } from "../../services/clubzone";
import Spinner from "../ui/Spinner";

const GREETING = {
  role: "assistant",
  content:
    "Hi! I'm the ClubZone assistant. Ask me which club fits your interests, what's coming up this month, or how to register for an event — I answer from live campus data and show you the sources.",
  sources: []
};

const TYPE_ICON = { club: "◆", event: "◈", post: "◉", help: "◇" };

/**
 * Floating RAG chat.
 *
 * Every answer is grounded in retrieved club/event/post records, and the source
 * chips below each reply link straight to the page the answer came from.
 */
const Assistant = () => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([GREETING]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState(null);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && !status) getAssistantStatus().then(setStatus);
  }, [open, status]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const send = async (question) => {
    const text = (question ?? input).trim();
    if (!text || sending) return;

    const history = messages
      .filter((m) => m !== GREETING)
      .map(({ role, content }) => ({ role, content }));

    setMessages((current) => [...current, { role: "user", content: text }]);
    setInput("");
    setSending(true);

    try {
      const result = await askAssistant(text, history);
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.answer,
          sources: result.sources || [],
          mode: result.mode,
          notice: result.notice
        }
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: readErrorMessage(
            error,
            "I couldn't reach the campus database. Try again in a moment."
          ),
          sources: [],
          isError: true
        }
      ]);
    } finally {
      setSending(false);
    }
  };

  const suggestions = status?.suggestions || [];
  const showSuggestions = messages.length === 1 && suggestions.length > 0;

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close the assistant" : "Ask the ClubZone assistant"}
        className="fixed bottom-5 right-5 z-[90] grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-brand to-accent text-white shadow-float transition-transform duration-300 hover:scale-110 active:scale-95"
      >
        {open ? <XMarkIcon className="h-6 w-6" /> : <SparklesIcon className="h-6 w-6" />}
      </button>

      {open && (
        <div className="glass animate-rise fixed bottom-24 right-5 z-[90] flex h-[min(34rem,72vh)] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl shadow-float">
          <header className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand to-accent text-white">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-sm font-bold">ClubZone Assistant</h2>
              <p className="truncate text-[11px] text-muted">
                {status
                  ? status.generation === "claude"
                    ? `Claude + ${status.indexedDocuments} indexed records`
                    : status.generation === "offline"
                      ? "Offline — start the backend to ask"
                      : `Search over ${status.indexedDocuments} campus records`
                  : "Connecting…"}
              </p>
            </div>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "bg-gradient-to-br from-brand to-accent text-white"
                      : message.isError
                        ? "border border-rose-500/40 bg-rose-500/10 text-rose-500"
                        : "border border-line bg-surface text-ink"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{message.content}</p>

                  {message.notice && (
                    <p className="mt-2 text-[11px] italic text-muted">{message.notice}</p>
                  )}

                  {message.sources?.length > 0 && (
                    <div className="mt-2.5 border-t border-line pt-2">
                      <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
                        Sources
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {message.sources.map((source, index) => (
                          <Link
                            key={source.id}
                            to={source.link || "/"}
                            onClick={() => setOpen(false)}
                            className="chip !py-0.5 transition-colors hover:border-brand hover:text-brand"
                            title={`${source.type} · relevance ${source.score}`}
                          >
                            <span aria-hidden="true">{TYPE_ICON[source.type] || "◇"}</span>
                            <span className="max-w-[9rem] truncate">
                              [{index + 1}] {source.title}
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-sm text-muted">
                  <Spinner className="h-4 w-4" />
                  Searching campus records…
                </div>
              </div>
            )}

            {showSuggestions && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => send(suggestion)}
                    className="chip transition-colors hover:border-brand hover:text-brand"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex items-center gap-2 border-t border-line p-3"
          >
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about clubs, events, posts…"
              maxLength={500}
              className="field !py-2"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="btn btn-primary !px-3 !py-2"
              aria-label="Send question"
            >
              <PaperAirplaneIcon className="h-4.5 w-4.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Assistant;
