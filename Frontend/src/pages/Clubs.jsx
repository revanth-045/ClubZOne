import { useEffect, useState } from "react";
import ClubCard from "../components/clubs/ClubCard";
import Reveal from "../components/ui/Reveal";
import EmptyState from "../components/ui/EmptyState";
import { CardGridSkeleton } from "../components/ui/Skeleton";
import { getClubs } from "../services/clubzone";

const Clubs = () => {
  const [clubs, setClubs] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getClubs()
      .then(setClubs)
      .catch((error) => console.error("Failed to load clubs:", error))
      .finally(() => setLoading(false));
  }, []);

  const needle = search.trim().toLowerCase();
  const filtered = needle
    ? clubs.filter(
        (club) =>
          club.clubname.toLowerCase().includes(needle) ||
          club.description?.toLowerCase().includes(needle)
      )
    : clubs;

  return (
    <div className="relative">
      <div className="aurora opacity-50" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-14">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
              Communities
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
              All clubs
            </h1>
            <p className="mt-3 max-w-xl text-sm text-muted">
              Technical, cultural, creative and sporting — find the room where you belong.
            </p>
          </div>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clubs…"
            aria-label="Search clubs"
            className="field !w-auto min-w-[14rem]"
          />
        </header>

        {loading ? (
          <CardGridSkeleton
            count={8}
            className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="◆"
            title="No clubs matched"
            description="Try a different name, or clear the search to see every club."
          />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((club, i) => (
              <Reveal key={club._id} delay={(i % 4) * 70}>
                <ClubCard club={club} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Clubs;
