import mongoose from "mongoose";
import Event from "../models/event.model.js";
import Registration from "../models/registration.model.js";

const derivedStatus = (event) => {
  const now = Date.now();
  const when = new Date(event.date).getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  if (event.status === "completed") return "completed";
  if (when < now - dayMs) return "completed";
  if (when <= now + dayMs && when >= now - dayMs) return "ongoing";
  return "upcoming";
};

const shapeEvent = (event) => ({
  _id: event._id,
  title: event.title,
  description: event.description,
  date: event.date,
  venue: event.venue,
  status: derivedStatus(event),
  eventType: event.eventType,
  images: event.images || [],
  tags: event.tags || [],
  capacity: event.capacity || 0,
  registrationOpen: event.registrationOpen !== false,
  registrationCount: event.registrationCount || 0,
  seatsLeft:
    event.capacity > 0
      ? Math.max(0, event.capacity - (event.registrationCount || 0))
      : null,
  club: event.club?._id
    ? { _id: event.club._id, clubname: event.club.clubname, image: event.club.image }
    : event.club
});

/**
 * Global events listing across every club.
 * Query: ?scope=upcoming|past|all&club=<clubId>&limit=50
 */
export const getEvents = async (req, res) => {
  try {
    const { scope = "upcoming", club } = req.query;
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));

    const filter = { eventType: "main" };
    if (club && mongoose.Types.ObjectId.isValid(club)) filter.club = club;

    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    if (scope === "upcoming") filter.date = { $gte: dayAgo };
    if (scope === "past") filter.date = { $lt: dayAgo };

    const events = await Event.find(filter)
      .sort(scope === "past" ? { date: -1 } : { date: 1 })
      .limit(limit)
      .populate("club", "clubname image")
      .lean();

    res.status(200).json(events.map(shapeEvent));
  } catch (err) {
    console.error("getEvents error:", err);
    res.status(500).json({ message: "Failed to load events" });
  }
};

export const getEventById = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    const event = await Event.findById(eventId)
      .populate("club", "clubname image description")
      .lean();

    if (!event) return res.status(404).json({ message: "Event not found" });

    const shaped = shapeEvent(event);

    if (req.user) {
      const existing = await Registration.findOne({
        event: eventId,
        user: req.user._id,
        status: { $ne: "cancelled" }
      }).lean();

      shaped.myRegistration = existing
        ? { _id: existing._id, status: existing.status, createdAt: existing.createdAt }
        : null;
    }

    res.status(200).json(shaped);
  } catch (err) {
    console.error("getEventById error:", err);
    res.status(500).json({ message: "Failed to load the event" });
  }
};
