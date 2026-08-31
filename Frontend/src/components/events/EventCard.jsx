import { Link } from "react-router-dom";
import { CalendarDaysIcon, MapPinIcon, UsersIcon } from "@heroicons/react/24/outline";
import { dayParts, relativeTime } from "../../lib/format";

const STATUS_STYLES = {
  upcoming: "chip-brand",
  ongoing: "border-emerald-500/40 bg-emerald-500/10 text-emerald-500",
  completed: "opacity-70"
};

const EventCard = ({ event, compact = false }) => {
  const { day, month } = dayParts(event.date);
  const cover = event.images?.[0]?.url;
  const isPast = event.status === "completed";
  const full = event.seatsLeft === 0;

  return (
    <article className="surface-card group flex overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-float">
      {cover && !compact && (
        <Link
          to={`/events/${event._id}`}
          className="hidden w-44 shrink-0 overflow-hidden sm:block"
        >
          <img
            src={cover}
            alt={event.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      )}

      <div className="flex flex-1 gap-4 p-5">
        <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent text-white">
          <span className="font-display text-xl font-extrabold leading-none">{day}</span>
          <span className="mt-0.5 text-[10px] font-bold tracking-widest">{month}</span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`chip ${STATUS_STYLES[event.status] || ""}`}>
              {event.status}
            </span>
            <span className="text-xs font-medium text-muted">{relativeTime(event.date)}</span>
          </div>

          <h3 className="mt-2 font-display text-base font-bold leading-snug text-ink">
            <Link to={`/events/${event._id}`} className="transition-colors hover:text-brand">
              {event.title}
            </Link>
          </h3>

          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">
            {event.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDaysIcon className="h-4 w-4" />
              {event.club?.clubname}
            </span>
            {event.venue && (
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="h-4 w-4" />
                {event.venue}
              </span>
            )}
            {event.capacity > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <UsersIcon className="h-4 w-4" />
                {full ? "Full — waitlist open" : `${event.seatsLeft} seats left`}
              </span>
            )}
          </div>

          {!isPast && (
            <Link
              to={`/events/${event._id}/register`}
              className="btn btn-primary mt-4 !py-1.5 !text-xs"
            >
              {full ? "Join waitlist" : "Register"}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
};

export default EventCard;
