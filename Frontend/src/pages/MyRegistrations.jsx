import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDaysIcon, MapPinIcon } from "@heroicons/react/24/outline";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Reveal from "../components/ui/Reveal";
import EmptyState from "../components/ui/EmptyState";
import { CardGridSkeleton } from "../components/ui/Skeleton";
import { dayParts, formatDateTime, relativeTime } from "../lib/format";
import { cancelRegistration, getMyRegistrations, readErrorMessage } from "../services/clubzone";

const STATUS_STYLE = {
  confirmed: "border-emerald-500/40 bg-emerald-500/10 text-emerald-500",
  waitlisted: "border-amber-500/40 bg-amber-500/10 text-amber-500",
  cancelled: "opacity-70"
};

const MyRegistrations = () => {
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    getMyRegistrations()
      .then(setRegistrations)
      .catch((error) => console.error("Failed to load registrations:", error))
      .finally(() => setLoading(false));
  }, [isAuthenticated]);

  const handleCancel = async (registrationId) => {
    setCancelling(registrationId);
    try {
      await cancelRegistration(registrationId);
      setRegistrations((current) =>
        current.map((r) => (r._id === registrationId ? { ...r, status: "cancelled" } : r))
      );
      toast("Registration cancelled", "success");
    } catch (error) {
      toast(readErrorMessage(error, "Couldn't cancel the registration"), "error");
    } finally {
      setCancelling(null);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-20 pt-14">
        <CardGridSkeleton count={3} className="grid gap-5" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-5 pb-20 pt-20">
        <EmptyState
          icon="◇"
          title="Sign in to see your registrations"
          description="Everything you've signed up for lives here once you're logged in."
          action={
            <Link to="/login" className="btn btn-primary mt-2">
              Log in
            </Link>
          }
        />
      </div>
    );
  }

  const active = registrations.filter((r) => r.status !== "cancelled");

  return (
    <div className="relative">
      <div className="aurora opacity-40" aria-hidden="true" />

      <div className="relative mx-auto max-w-3xl px-5 pb-20 pt-14">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Your plans</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
            My registrations
          </h1>
          <p className="mt-3 text-sm text-muted">
            {active.length
              ? `You have ${active.length} active registration${active.length > 1 ? "s" : ""}.`
              : "Nothing booked yet."}
          </p>
        </header>

        {registrations.length === 0 ? (
          <EmptyState
            icon="◈"
            title="No registrations yet"
            description="Browse what's happening on campus and grab a seat."
            action={
              <Link to="/events" className="btn btn-primary mt-2">
                Find an event
              </Link>
            }
          />
        ) : (
          <div className="grid gap-4">
            {registrations.map((registration, i) => {
              const event = registration.event;
              const { day, month } = dayParts(event.date);
              const cancelled = registration.status === "cancelled";

              return (
                <Reveal key={registration._id} delay={Math.min(i, 5) * 60}>
                  <article
                    className={`surface-card flex gap-4 p-5 ${cancelled ? "opacity-60" : ""}`}
                  >
                    <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-gradient-to-br from-brand to-accent text-white">
                      <span className="font-display text-xl font-extrabold leading-none">
                        {day}
                      </span>
                      <span className="mt-0.5 text-[10px] font-bold tracking-widest">
                        {month}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`chip ${STATUS_STYLE[registration.status]}`}>
                          {registration.status}
                        </span>
                        <span className="text-xs text-muted">{relativeTime(event.date)}</span>
                      </div>

                      <h2 className="mt-2 font-display text-base font-bold">
                        <Link
                          to={`/events/${event._id}`}
                          className="transition-colors hover:text-brand"
                        >
                          {event.title}
                        </Link>
                      </h2>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDaysIcon className="h-4 w-4" />
                          {formatDateTime(event.date)}
                        </span>
                        {event.venue && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPinIcon className="h-4 w-4" />
                            {event.venue}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 text-xs text-muted">
                        {event.club?.clubname} · Roll {registration.rollNumber}
                      </p>

                      {!cancelled && (
                        <button
                          onClick={() => handleCancel(registration._id)}
                          disabled={cancelling === registration._id}
                          className="btn btn-outline mt-3 !py-1.5 !text-xs hover:!border-rose-500 hover:!text-rose-500"
                        >
                          {cancelling === registration._id
                            ? "Cancelling…"
                            : "Cancel registration"}
                        </button>
                      )}
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRegistrations;
