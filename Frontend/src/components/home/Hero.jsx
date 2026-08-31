import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MagnifyingGlassIcon, SparklesIcon } from "@heroicons/react/24/outline";
import { searchEverything } from "../../services/clubzone";

const ROTATING = ["your people", "your stage", "your first hackathon", "your next weekend"];
const TYPE_LABEL = { club: "Club", event: "Event", post: "Post", help: "Guide" };

const Hero = ({ stats }) => {
  const navigate = useNavigate();
  const [phrase, setPhrase] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [focused, setFocused] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    const id = setInterval(() => setPhrase((p) => (p + 1) % ROTATING.length), 2800);
    return () => clearInterval(id);
  }, []);

  // Debounced search against the same index the assistant uses.
  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const id = setTimeout(() => {
      searchEverything(query).then((data) => setResults((data.results || []).slice(0, 6)));
    }, 250);

    return () => clearTimeout(id);
  }, [query]);

  useEffect(() => {
    const onClickAway = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setFocused(false);
    };
    document.addEventListener("mousedown", onClickAway);
    return () => document.removeEventListener("mousedown", onClickAway);
  }, []);

  const showResults = focused && results.length > 0;

  return (
    <section className="relative overflow-hidden px-5 pb-16 pt-16 sm:pt-24">
      <div className="aurora" aria-hidden="true" />

      <div className="relative mx-auto max-w-3xl text-center">
        <span className="chip chip-brand animate-rise">
          <SparklesIcon className="h-3.5 w-3.5" />
          Now with an AI campus assistant
        </span>

        <h1 className="animate-rise mt-6 font-display text-4xl font-extrabold leading-[1.08] sm:text-6xl">
          Find{" "}
          <span key={phrase} className="text-gradient animate-rise inline-block">
            {ROTATING[phrase]}
          </span>
          <br />
          on campus.
        </h1>

        <p className="animate-rise mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted">
          Every club, every event, every story from Sreenidhi — in one place. Discover a
          community, register in seconds, and never miss what's happening.
        </p>

        <div ref={boxRef} className="relative z-20 mx-auto mt-8 max-w-xl">
          <div className="surface-card flex items-center gap-2 !rounded-2xl px-3 py-2">
            <MagnifyingGlassIcon className="h-5 w-5 shrink-0 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setFocused(true)}
              placeholder="Search clubs, events and posts…"
              aria-label="Search ClubZone"
              className="w-full bg-transparent py-1.5 text-sm outline-none placeholder:text-muted"
            />
            <Link to="/clubs" className="btn btn-primary !py-1.5 !text-xs">
              Browse
            </Link>
          </div>

          {showResults && (
            <div className="surface-card animate-rise absolute inset-x-0 top-full mt-2 overflow-hidden !rounded-2xl p-1.5 shadow-float">
              {results.map((result) => (
                <button
                  key={result.id}
                  onClick={() => {
                    navigate(result.link || "/");
                    setFocused(false);
                    setQuery("");
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-surface-2"
                >
                  <span className="chip chip-brand shrink-0 !py-0.5 text-[10px]">
                    {TYPE_LABEL[result.type] || "Result"}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {result.title}
                  </span>
                  {result.clubName && (
                    <span className="hidden shrink-0 text-xs text-muted sm:block">
                      {result.clubName}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <dl className="animate-rise mx-auto mt-12 grid max-w-lg grid-cols-3 gap-4">
          {[
            { label: "Clubs", value: stats.clubs },
            { label: "Upcoming events", value: stats.events },
            { label: "Posts shared", value: stats.posts }
          ].map((stat) => (
            <div key={stat.label} className="surface-card px-3 py-4">
              <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {stat.label}
              </dt>
              <dd className="mt-1 font-display text-2xl font-extrabold text-gradient">
                {stat.value ?? "—"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default Hero;
