import { useCallback, useEffect, useState } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import PostCard from "../components/posts/PostCard";
import Reveal from "../components/ui/Reveal";
import EmptyState from "../components/ui/EmptyState";
import Spinner from "../components/ui/Spinner";
import { CardGridSkeleton } from "../components/ui/Skeleton";
import { getClubs, getPosts } from "../services/clubzone";

const PAGE_SIZE = 9;

const SORTS = [
  { value: "recent", label: "Latest" },
  { value: "popular", label: "Most liked" }
];

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [sort, setSort] = useState("recent");
  const [club, setClub] = useState("");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    getClubs().then(setClubs).catch(() => setClubs([]));
  }, []);

  // Debounce the search box so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const id = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(id);
  }, [search]);

  const load = useCallback(
    async (nextPage) => {
      const isFirstPage = nextPage === 1;
      isFirstPage ? setLoading(true) : setLoadingMore(true);

      try {
        const data = await getPosts({
          page: nextPage,
          limit: PAGE_SIZE,
          sort,
          club: club || undefined,
          q: query || undefined
        });

        setPosts((current) => (isFirstPage ? data.posts : [...current, ...data.posts]));
        setHasMore(data.hasMore);
        setTotal(data.total);
        setPage(nextPage);
      } catch (error) {
        console.error("Failed to load posts:", error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [sort, club, query]
  );

  useEffect(() => {
    load(1);
  }, [load]);

  const handleLikeChange = (postId, result) => {
    setPosts((current) =>
      current.map((post) => (post._id === postId ? { ...post, ...result } : post))
    );
  };

  return (
    <div className="relative">
      <div className="aurora opacity-50" aria-hidden="true" />

      <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-14">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Campus feed
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            Posts from every club
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted">
            Recaps, results and photo dumps from across campus. Tap the heart on anything
            you like — the counter is shared by everyone.
          </p>
        </header>

        <div className="surface-card mb-8 flex flex-wrap items-center gap-3 p-3">
          <div className="flex min-w-[12rem] flex-1 items-center gap-2 rounded-xl bg-surface-2 px-3">
            <MagnifyingGlassIcon className="h-4.5 w-4.5 shrink-0 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts…"
              aria-label="Search posts"
              className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-muted"
            />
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

          <div className="flex rounded-xl border border-line bg-surface-2 p-1">
            {SORTS.map((option) => (
              <button
                key={option.value}
                onClick={() => setSort(option.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  sort === option.value
                    ? "bg-gradient-to-br from-brand to-accent text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <CardGridSkeleton count={6} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" />
        ) : posts.length === 0 ? (
          <EmptyState
            icon="◉"
            title="No posts found"
            description={
              query || club
                ? "Try a different search term or clear the club filter."
                : "Clubs haven't posted anything yet. Check back soon."
            }
            action={
              (query || club) && (
                <button
                  onClick={() => {
                    setSearch("");
                    setClub("");
                  }}
                  className="btn btn-ghost mt-2"
                >
                  Clear filters
                </button>
              )
            }
          />
        ) : (
          <>
            <p className="mb-4 text-xs font-medium text-muted">
              Showing {posts.length} of {total} posts
            </p>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, i) => (
                <Reveal key={post._id} delay={(i % 3) * 70}>
                  <PostCard post={post} onLikeChange={handleLikeChange} />
                </Reveal>
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 flex justify-center">
                <button
                  onClick={() => load(page + 1)}
                  disabled={loadingMore}
                  className="btn btn-ghost"
                >
                  {loadingMore ? <Spinner className="h-4 w-4" /> : null}
                  {loadingMore ? "Loading…" : "Load more posts"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Posts;
