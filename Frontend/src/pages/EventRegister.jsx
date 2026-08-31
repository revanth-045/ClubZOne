import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  CalendarDaysIcon,
  CheckCircleIcon,
  MapPinIcon,
  UsersIcon
} from "@heroicons/react/24/outline";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Reveal from "../components/ui/Reveal";
import Spinner from "../components/ui/Spinner";
import Skeleton from "../components/ui/Skeleton";
import EmptyState from "../components/ui/EmptyState";
import { formatDateTime, relativeTime } from "../lib/format";
import { getEvent, registerForEvent, readErrorMessage } from "../services/clubzone";

const DEPARTMENTS = [
  "Information Technology",
  "Computer Science and Engineering",
  "Electronics and Communication",
  "Electrical and Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Artificial Intelligence and Data Science",
  "Other"
];

const YEARS = [
  { value: "1", label: "1st year" },
  { value: "2", label: "2nd year" },
  { value: "3", label: "3rd year" },
  { value: "4", label: "4th year" }
];

const EMPTY_FORM = {
  fullName: "",
  email: "",
  phone: "",
  rollNumber: "",
  department: "",
  year: "",
  teamName: "",
  note: ""
};

/** Client-side mirror of the server's rules — the server still validates. */
const validate = (form) => {
  const errors = {};

  if (!form.fullName.trim()) errors.fullName = "Tell us your name";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email address";
  if (!/^[0-9+\-\s]{10,15}$/.test(form.phone)) errors.phone = "Enter a valid phone number";
  if (!form.rollNumber.trim()) errors.rollNumber = "Roll number is required";
  if (!form.department) errors.department = "Choose your department";
  if (!form.year) errors.year = "Choose your year";

  return errors;
};

const EventRegister = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    getEvent(id)
      .then(setEvent)
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  // Prefill what we already know about the signed-in student.
  useEffect(() => {
    if (user) {
      setForm((current) => ({
        ...current,
        fullName: current.fullName || user.fullName || "",
        email: current.email || user.email || ""
      }));
    }
  }, [user]);

  const update = (field) => (e) => {
    const { value } = e.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const found = validate(form);
    if (Object.keys(found).length) {
      setErrors(found);
      toast("Please fix the highlighted fields", "error");
      return;
    }

    setSubmitting(true);
    try {
      const result = await registerForEvent(id, form);
      setSuccess(result);
      toast(result.message, "success");
    } catch (error) {
      toast(readErrorMessage(error, "Registration failed"), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-5 pb-20 pt-14">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-64 w-full rounded-2xl" />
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

  if (!isAuthenticated) {
    return (
      <div className="mx-auto max-w-2xl px-5 pb-20 pt-20">
        <EmptyState
          icon="◇"
          title="Sign in to register"
          description={`You need a ClubZone account to register for ${event.title}. It takes a minute.`}
          action={
            <div className="mt-3 flex gap-3">
              <Link to="/login" className="btn btn-primary">
                Log in
              </Link>
              <Link to="/signup" className="btn btn-ghost">
                Create account
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  if (success) {
    const waitlisted = success.registration?.status === "waitlisted";

    return (
      <div className="mx-auto max-w-xl px-5 pb-20 pt-20">
        <Reveal>
          <div className="surface-card overflow-hidden text-center">
            <div className="bg-gradient-to-br from-brand to-accent px-6 py-10 text-white">
              <CheckCircleIcon className="mx-auto h-16 w-16" />
              <h1 className="mt-4 font-display text-2xl font-extrabold">
                {waitlisted ? "You're on the waitlist" : "You're registered!"}
              </h1>
              <p className="mt-2 text-sm text-white/80">{success.message}</p>
            </div>

            <div className="space-y-4 p-6">
              <div className="rounded-xl border border-line bg-surface-2 p-4 text-left">
                <p className="font-display text-lg font-bold">{event.title}</p>
                <p className="mt-1 text-sm text-muted">{formatDateTime(event.date)}</p>
                {event.venue && <p className="text-sm text-muted">{event.venue}</p>}
              </div>

              <dl className="grid grid-cols-2 gap-3 text-left text-sm">
                <div>
                  <dt className="text-xs font-semibold uppercase text-muted">Name</dt>
                  <dd className="mt-0.5 font-medium">{success.registration.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-muted">Roll number</dt>
                  <dd className="mt-0.5 font-medium">{success.registration.rollNumber}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link to="/my-registrations" className="btn btn-primary">
                  My registrations
                </Link>
                <button onClick={() => navigate("/events")} className="btn btn-ghost">
                  Find more events
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    );
  }

  const full = event.seatsLeft === 0;

  return (
    <div className="mx-auto max-w-5xl px-5 pb-20 pt-8">
      <Link
        to={`/events/${event._id}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-brand"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to event
      </Link>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Reveal>
          <form onSubmit={handleSubmit} className="surface-card p-6 sm:p-8" noValidate>
            <header className="mb-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
                Registration
              </p>
              <h1 className="mt-2 font-display text-2xl font-extrabold">
                {full ? "Join the waitlist" : "Reserve your spot"}
              </h1>
              <p className="mt-2 text-sm text-muted">
                {full
                  ? "This event is full. Add your details and we'll hold a waitlist place for you."
                  : "Your seat is confirmed the moment you submit."}
              </p>
            </header>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="fullName" className="field-label">Full name *</label>
                <input
                  id="fullName"
                  value={form.fullName}
                  onChange={update("fullName")}
                  placeholder="As it appears on your ID card"
                  className="field"
                  aria-invalid={!!errors.fullName}
                />
                {errors.fullName && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.fullName}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="field-label">College email *</label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={update("email")}
                  placeholder="you@sreenidhi.edu.in"
                  className="field"
                  aria-invalid={!!errors.email}
                />
                {errors.email && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.email}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="field-label">Phone *</label>
                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={update("phone")}
                  placeholder="10-digit mobile number"
                  className="field"
                  aria-invalid={!!errors.phone}
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.phone}</p>
                )}
              </div>

              <div>
                <label htmlFor="rollNumber" className="field-label">Roll number *</label>
                <input
                  id="rollNumber"
                  value={form.rollNumber}
                  onChange={update("rollNumber")}
                  placeholder="22311A1209"
                  className="field uppercase"
                  aria-invalid={!!errors.rollNumber}
                />
                {errors.rollNumber && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.rollNumber}</p>
                )}
              </div>

              <div>
                <label htmlFor="year" className="field-label">Year of study *</label>
                <select
                  id="year"
                  value={form.year}
                  onChange={update("year")}
                  className="field"
                  aria-invalid={!!errors.year}
                >
                  <option value="">Select year</option>
                  {YEARS.map((y) => (
                    <option key={y.value} value={y.value}>{y.label}</option>
                  ))}
                </select>
                {errors.year && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.year}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="department" className="field-label">Department *</label>
                <select
                  id="department"
                  value={form.department}
                  onChange={update("department")}
                  className="field"
                  aria-invalid={!!errors.department}
                >
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                {errors.department && (
                  <p className="mt-1.5 text-xs font-medium text-rose-500">{errors.department}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="teamName" className="field-label">
                  Team name <span className="font-normal">(optional)</span>
                </label>
                <input
                  id="teamName"
                  value={form.teamName}
                  onChange={update("teamName")}
                  placeholder="If you're entering as a team"
                  className="field"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="note" className="field-label">
                  Anything the organisers should know? <span className="font-normal">(optional)</span>
                </label>
                <textarea
                  id="note"
                  value={form.note}
                  onChange={update("note")}
                  rows={3}
                  maxLength={500}
                  placeholder="Dietary requirements, accessibility needs, equipment you're bringing…"
                  className="field resize-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary mt-6 w-full !py-3"
            >
              {submitting && <Spinner className="h-4 w-4" />}
              {submitting ? "Submitting…" : full ? "Join the waitlist" : "Confirm registration"}
            </button>

            <p className="mt-3 text-center text-xs text-muted">
              Your details are shared only with {event.club?.clubname} for this event.
            </p>
          </form>
        </Reveal>

        <Reveal delay={80}>
          <aside className="surface-card sticky top-24 overflow-hidden">
            {event.images?.[0]?.url && (
              <img
                src={event.images[0].url}
                alt={event.title}
                className="aspect-[16/10] w-full object-cover"
              />
            )}

            <div className="space-y-4 p-5">
              <div>
                <span className="chip chip-brand">{event.club?.clubname}</span>
                <h2 className="mt-2.5 font-display text-lg font-bold leading-snug">
                  {event.title}
                </h2>
              </div>

              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2.5">
                  <CalendarDaysIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand" />
                  <div>
                    <p className="font-medium">{formatDateTime(event.date)}</p>
                    <p className="text-xs text-muted">{relativeTime(event.date)}</p>
                  </div>
                </li>
                {event.venue && (
                  <li className="flex items-start gap-2.5">
                    <MapPinIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand" />
                    <p className="font-medium">{event.venue}</p>
                  </li>
                )}
                <li className="flex items-start gap-2.5">
                  <UsersIcon className="mt-0.5 h-4.5 w-4.5 shrink-0 text-brand" />
                  <p className="font-medium">
                    {event.capacity > 0
                      ? full
                        ? "Full — waitlist only"
                        : `${event.seatsLeft} seats left`
                      : "Open to everyone"}
                  </p>
                </li>
              </ul>

              <p className="border-t border-line pt-4 text-sm leading-relaxed text-muted">
                {event.description}
              </p>
            </div>
          </aside>
        </Reveal>
      </div>
    </div>
  );
};

export default EventRegister;
