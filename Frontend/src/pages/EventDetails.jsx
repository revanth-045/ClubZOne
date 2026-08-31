import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CalendarDaysIcon,
  MapPinIcon,
  UsersIcon,
  CheckBadgeIcon,
  ArrowLeftIcon
} from "@heroicons/react/24/outline";
import Reveal from "../components/ui/Reveal";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { formatDateTime, relativeTime } from "../lib/format";
import { getEvent } from "../services/clubzone";

const EventDetails = () => {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getEvent(id)
      .then(setEvent)
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-5 pb-20 pt-14">
        <Skeleton className="aspect-[21/9] w-full rounded-2xl" />
        <Skeleton className="h-8 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-2xl px-5 pb-20 pt-20">
        <EmptyState
          icon="◈"
          title="Event not found"
          description="This event may have been removed or the link is wrong."
          action={
            <Link to="/events" className="btn btn-primary mt-2">
              Browse all events
            </Link>
          }
        />
      </div>
    );
  }

  const cover = event.images?.[0]?.url;
  const isPast = event.status === "completed";
  const full = event.seatsLeft === 0;
  const registered = !!event.myRegistration;

  return (
    <div className="mx-auto max-w-4xl px-5 pb-20 pt-8">
      <Link
        to="/events"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-brand"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        All events
      </Link>

      <Reveal>
        <article className="surface-card overflow-hidden">
          {cover && (
            <div className="relative">
              <img
                src={cover}
                alt={event.title}
                className="aspect-[21/9] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <span className="chip chip-brand">{event.status}</span>
                <h1 className="mt-3 font-display text-2xl font-extrabold text-white drop-shadow sm:text-4xl">
                  {event.title}
                </h1>
              </div>
            </div>
          )}

          <div className="space-y-6 p-6 sm:p-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-surface-2 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                  <CalendarDaysIcon className="h-4 w-4" /> When
                </p>
                <p className="mt-1.5 text-sm font-semibold">{formatDateTime(event.date)}</p>
                <p className="text-xs text-muted">{relativeTime(event.date)}</p>
              </div>

              <div className="rounded-xl border border-line bg-surface-2 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                  <MapPinIcon className="h-4 w-4" /> Where
                </p>
                <p className="mt-1.5 text-sm font-semibold">
                  {event.venue || "To be announced"}
                </p>
                <p className="text-xs text-muted">{event.club?.clubname}</p>
              </div>

              <div className="rounded-xl border border-line bg-surface-2 p-4">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-muted">
                  <UsersIcon className="h-4 w-4" /> Seats
                </p>
                <p className="mt-1.5 text-sm font-semibold">
                  {event.capacity > 0
                    ? full
                      ? "Full — waitlist open"
                      : `${event.seatsLeft} of ${event.capacity} left`
                    : "Open to everyone"}
                </p>
                <p className="text-xs text-muted">
                  {event.registrationCount} registered
                </p>
              </div>
            </div>

            {event.capacity > 0 && (
              <div
                className="h-2 overflow-hidden rounded-full bg-surface-2"
                role="progressbar"
                aria-valuenow={event.registrationCount}
                aria-valuemax={event.capacity}
                aria-label="Seats filled"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand to-accent transition-all duration-700"
                  style={{
                    width: `${Math.min(100, (event.registrationCount / event.capacity) * 100)}%`
                  }}
                />
              </div>
            )}

            <div>
              <h2 className="font-display text-lg font-bold">About this event</h2>
              <p className="mt-2 whitespace-pre-wrap leading-relaxed text-muted">
                {event.description}
              </p>
            </div>

            {event.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag) => (
                  <span key={tag} className="chip">#{tag}</span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
              {registered ? (
                <>
                  <span className="btn border border-emerald-500/40 bg-emerald-500/10 text-emerald-500">
                    <CheckBadgeIcon className="h-5 w-5" />
                    You're {event.myRegistration.status}
                  </span>
                  <Link to="/my-registrations" className="btn btn-ghost">
                    Manage registration
                  </Link>
                </>
              ) : isPast ? (
                <span className="chip">This event has ended</span>
              ) : event.registrationOpen === false ? (
                <span className="chip">Registrations are closed</span>
              ) : (
                <Link to={`/events/${event._id}/register`} className="btn btn-primary">
                  {full ? "Join the waitlist" : "Register for this event"}
                </Link>
              )}

              {event.club?._id && (
                <Link to={`/clubs/${event.club._id}`} className="btn btn-outline">
                  About {event.club.clubname}
                </Link>
              )}
            </div>
          </div>
        </article>
      </Reveal>
    </div>
  );
};

export default EventDetails;
