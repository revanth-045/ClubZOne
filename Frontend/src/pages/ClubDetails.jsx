import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import EventCard from "../components/events/EventCard";
import PostCard from "../components/posts/PostCard";
import Avatar from "../components/ui/Avatar";
import Reveal from "../components/ui/Reveal";
import EmptyState from "../components/ui/EmptyState";
import Skeleton, { CardGridSkeleton } from "../components/ui/Skeleton";
import { getClubDetails, getClubMembers, getPosts } from "../services/clubzone";

const TABS = [
  { value: "about", label: "About" },
  { value: "events", label: "Events" },
  { value: "posts", label: "Posts" },
  { value: "members", label: "Members" }
];

const MemberGroup = ({ title, people, badge }) => {
  if (!people?.length) return null;

  return (
    <div>
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted">{title}</h3>
      <div className="mt-3 flex flex-wrap gap-3">
        {people.map((person) => (
          <div
            key={person._id}
            className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2 py-2 pl-2 pr-4"
          >
            <Avatar name={person.fullName} src={person.profilePic} size="sm" />
            <div>
              <p className="text-sm font-semibold leading-tight">{person.fullName}</p>
              {badge && <p className="text-[11px] text-muted">{badge}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const ClubDetails = () => {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [members, setMembers] = useState(null);
  const [posts, setPosts] = useState([]);
  const [tab, setTab] = useState("about");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setTab("about");

    Promise.all([
      getClubDetails(id),
      getClubMembers(id).catch(() => null),
      getPosts({ club: id, limit: 6 }).catch(() => ({ posts: [] }))
    ])
      .then(([details, membersData, postsData]) => {
        setData(details);
        setMembers(membersData);
        setPosts(postsData.posts || []);
      })
      .catch((error) => {
        console.error("Failed to load club:", error);
        setData(null);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleLikeChange = (postId, result) => {
    setPosts((current) =>
      current.map((post) => (post._id === postId ? { ...post, ...result } : post))
    );
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 px-5 pb-20 pt-14">
        <Skeleton className="h-56 w-full rounded-2xl" />
        <Skeleton className="h-8 w-1/2" />
        <CardGridSkeleton count={3} className="grid gap-5 md:grid-cols-3" />
      </div>
    );
  }

  if (!data?.club) {
    return (
      <div className="mx-auto max-w-2xl px-5 pb-20 pt-20">
        <EmptyState
          icon="◆"
          title="Club not found"
          description="This club may have been removed, or the link is out of date."
          action={
            <Link to="/clubs" className="btn btn-primary mt-2">
              Browse all clubs
            </Link>
          }
        />
      </div>
    );
  }

  const { club, events = [], completedMainEvents = [] } = data;
  const heads = members?.heads || club.heads || [];
  const viceHeads = members?.viceHeads || club.viceHeads || [];
  const generalMembers = members?.members || [];

  return (
    <div className="pb-20">
      <section className="relative overflow-hidden">
        <img
          src={club.image}
          alt=""
          aria-hidden="true"
          className="h-72 w-full object-cover sm:h-96"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-bg/20" />

        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-5xl px-5 pb-8">
            <Link
              to="/clubs"
              className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-brand"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              All clubs
            </Link>

            <div className="flex flex-wrap items-end gap-5">
              <img
                src={club.image}
                alt={club.clubname}
                className="h-24 w-24 rounded-2xl border-4 border-surface object-cover shadow-float"
              />
              <div className="min-w-0 flex-1">
                <h1 className="font-display text-3xl font-extrabold sm:text-4xl">
                  {club.clubname}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                  {club.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="chip chip-brand">{events.length} upcoming</span>
                  <span className="chip">{posts.length} posts</span>
                  <span className="chip">{heads.length + viceHeads.length + generalMembers.length} listed members</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-5">
        <nav className="no-scrollbar sticky top-20 z-30 -mx-1 mb-8 flex gap-1 overflow-x-auto rounded-2xl border border-line bg-surface/80 p-1.5 backdrop-blur-xl">
          {TABS.map((option) => (
            <button
              key={option.value}
              onClick={() => setTab(option.value)}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                tab === option.value
                  ? "bg-gradient-to-br from-brand to-accent text-white"
                  : "text-muted hover:text-ink"
              }`}
            >
              {option.label}
            </button>
          ))}
        </nav>

        {tab === "about" && (
          <Reveal className="space-y-6">
            <div className="surface-card p-6 sm:p-8">
              <h2 className="font-display text-xl font-bold">About {club.clubname}</h2>
              <p className="mt-3 whitespace-pre-wrap leading-relaxed text-muted">
                {club.aboutUs || club.description}
              </p>
            </div>

            {events.length > 0 && (
              <div>
                <h2 className="mb-4 font-display text-xl font-bold">Coming up next</h2>
                <div className="grid gap-4">
                  {events.slice(0, 2).map((event) => (
                    <EventCard key={event._id} event={{ ...event, club }} />
                  ))}
                </div>
              </div>
            )}
          </Reveal>
        )}

        {tab === "events" && (
          <Reveal className="space-y-8">
            <div>
              <h2 className="mb-4 font-display text-xl font-bold">Upcoming</h2>
              {events.length ? (
                <div className="grid gap-4">
                  {events.map((event) => (
                    <EventCard key={event._id} event={{ ...event, club }} />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon="◈"
                  title="No upcoming events"
                  description={`${club.clubname} hasn't scheduled anything new yet.`}
                />
              )}
            </div>

            {completedMainEvents.length > 0 && (
              <div>
                <h2 className="mb-4 font-display text-xl font-bold">Past events</h2>
                <div className="grid gap-4">
                  {completedMainEvents.map((event) => (
                    <EventCard key={event._id} event={{ ...event, club, status: "completed" }} />
                  ))}
                </div>
              </div>
            )}
          </Reveal>
        )}

        {tab === "posts" && (
          <Reveal>
            {posts.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} onLikeChange={handleLikeChange} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon="◉"
                title="No posts yet"
                description={`${club.clubname} hasn't shared anything on the feed.`}
                action={
                  <Link to="/posts" className="btn btn-ghost mt-2">
                    Browse the campus feed
                  </Link>
                }
              />
            )}
          </Reveal>
        )}

        {tab === "members" && (
          <Reveal>
            <div className="surface-card space-y-6 p-6 sm:p-8">
              <MemberGroup title="Club heads" people={heads} badge="Head" />
              <MemberGroup title="Vice heads" people={viceHeads} badge="Vice head" />
              <MemberGroup title="Members" people={generalMembers} />

              {!heads.length && !viceHeads.length && !generalMembers.length && (
                <p className="py-6 text-center text-sm text-muted">
                  No members listed for this club yet.
                </p>
              )}
            </div>
          </Reveal>
        )}
      </div>
    </div>
  );
};

export default ClubDetails;
