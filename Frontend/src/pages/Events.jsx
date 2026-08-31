import { useEffect, useState } from "react";
import EventCard from "../components/events/EventCard";
import Reveal from "../components/ui/Reveal";
import EmptyState from "../components/ui/EmptyState";
import { CardGridSkeleton } from "../components/ui/Skeleton";
import { getClubs, getEvents } from "../services/clubzone";

const SCOPES = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
  { value: "all", label: "Everything" }
];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [scope, setScope] = useState("upcoming");
  const [club, setClub] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getClubs().then(setClubs).catch(() => setClubs([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    getEvents({ scope, club: club || undefined })
      .then(setEvents)
      .catch((error) => console.error("Failed to load events:", error))
      .finally(() => setLoading(false));
  }, [scope, club]);

  return (
    <div className="relative">
      <div className="aurora opacity-50" aria-hidden="true" />

      <div className="relative mx-auto max-w-5xl px-5 pb-20 pt-14">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            What's on
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Campus events
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted">
            Hackathons, workshops, matches and shows. Registration takes about thirty
            seconds.
          </p>
        </header>

        <div className="surface-card mb-8 flex flex-wrap items-center gap-3 p-3">
          <div className="flex rounded-xl border border-line bg-surface-2 p-1">
            {SCOPES.map((option) => (
              <button
                key={option.value}
                onClick={() => setScope(option.value)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  scope === option.value
                    ? "bg-gradient-to-br from-brand to-accent text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <select
            value={club}
            onChange={(e) => setClub(e.target.value)}
            aria-label="Filter by club"
            className="field !w-auto !py-2.5"
          >
            <option value="">All clubs</option>
            {clubs.map((c) => (
              <option key={c._id} value={c._id}>
                {c.clubname}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <CardGridSkeleton count={4} className="grid gap-5" />
        ) : events.length === 0 ? (
          <EmptyState
            icon="◈"
            title={scope === "past" ? "No past events yet" : "Nothing scheduled"}
            description="Check back soon — clubs add new events every week."
          />
        ) : (
          <div className="grid gap-5">
            {events.map((event, i) => (
              <Reveal key={event._id} delay={Math.min(i, 5) * 60}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;
