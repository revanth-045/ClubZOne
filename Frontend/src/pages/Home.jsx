import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Hero from "../components/home/Hero";
import ClubCard from "../components/clubs/ClubCard";
import PostCard from "../components/posts/PostCard";
import EventCard from "../components/events/EventCard";
import Reveal from "../components/ui/Reveal";
import { CardGridSkeleton } from "../components/ui/Skeleton";
import { getClubs, getEvents, getPosts } from "../services/clubzone";

const SectionHeading = ({ eyebrow, title, description, action }) => (
  <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">{title}</h2>
      {description && <p className="mt-2 max-w-xl text-sm text-muted">{description}</p>}
    </div>
    {action}
  </div>
);

const Home = () => {
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      getClubs(),
      getEvents({ scope: "upcoming", limit: 4 }),
      getPosts({ limit: 3, sort: "popular" })
    ])
      .then(([clubsData, eventsData, postsData]) => {
        setClubs(clubsData);
        setEvents(eventsData);
        setPosts(postsData.posts);
      })
      .catch((error) => console.error("Home load failed:", error))
      .finally(() => setLoading(false));
  }, []);

  const handleLikeChange = (postId, result) => {
    setPosts((current) =>
      current.map((post) => (post._id === postId ? { ...post, ...result } : post))
    );
  };

  return (
    <>
      <Hero
        stats={{
          clubs: loading ? null : clubs.length,
          events: loading ? null : events.length,
          posts: loading ? null : posts.length ? `${posts.length}+` : 0
        }}
      />

      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal>
          <SectionHeading
            eyebrow="Communities"
            title="Explore the clubs"
            description="Every community on campus, one tap away. Pick the one that sounds like you."
            action={
              <Link to="/clubs" className="btn btn-ghost">
                See all clubs
              </Link>
            }
          />
        </Reveal>

        {loading ? (
          <CardGridSkeleton
            count={5}
            className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5"
          />
        ) : (
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
            {clubs.slice(0, 5).map((club, i) => (
              <Reveal key={club._id} delay={i * 70}>
                <ClubCard club={club} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="border-y border-line bg-bg-tint py-16">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <SectionHeading
              eyebrow="What's next"
              title="Upcoming events"
              description="Register in a few taps — your seat is confirmed instantly."
              action={
                <Link to="/events" className="btn btn-ghost">
                  All events
                </Link>
              }
            />
          </Reveal>

          {loading ? (
            <CardGridSkeleton count={4} className="grid gap-5 lg:grid-cols-2" />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {events.map((event, i) => (
                <Reveal key={event._id} delay={i * 70}>
                  <EventCard event={event} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal>
          <SectionHeading
            eyebrow="Campus feed"
            title="Most loved posts"
            description="What clubs have been up to lately, ranked by what students liked."
            action={
              <Link to="/posts" className="btn btn-ghost">
                Open the feed
              </Link>
            }
          />
        </Reveal>

        {loading ? (
          <CardGridSkeleton count={3} className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, i) => (
              <Reveal key={post._id} delay={i * 70}>
                <PostCard post={post} onLikeChange={handleLikeChange} />
              </Reveal>
            ))}
          </div>
        )}
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-brand to-accent px-8 py-14 text-center text-white">
            <div className="aurora opacity-40" aria-hidden="true" />
            <h2 className="relative font-display text-3xl font-extrabold">
              Ready to join something?
            </h2>
            <p className="relative mx-auto mt-3 max-w-md text-sm text-white/80">
              Create an account to register for events, like posts and keep track of
              everything you've signed up for.
            </p>
            <div className="relative mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/signup"
                className="btn bg-white font-bold text-brand hover:-translate-y-0.5"
              >
                Create an account
              </Link>
              <Link
                to="/events"
                className="btn border border-white/40 bg-white/10 text-white hover:bg-white/20"
              >
                Browse events
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
};

export default Home;
