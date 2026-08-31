import mongoose from "mongoose";
import Event from "../models/event.model.js";
import Registration from "../models/registration.model.js";

const REQUIRED = ["fullName", "email", "phone", "rollNumber", "department", "year"];

/**
 * Register the logged-in user for a main event.
 * The unique (event, user) index is what actually prevents double booking —
 * the pre-check below just gives a friendlier message in the common case.
 */
export const registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    const missing = REQUIRED.filter((field) => !String(req.body[field] || "").trim());
    if (missing.length) {
      return res
        .status(400)
        .json({ message: `Please fill: ${missing.join(", ")}`, missing });
    }

    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    if (event.eventType !== "main") {
      return res.status(400).json({ message: "This item is not a registerable event" });
    }

    if (event.registrationOpen === false) {
      return res.status(409).json({ message: "Registrations are closed for this event" });
    }

    if (new Date(event.date).getTime() < Date.now() - 24 * 60 * 60 * 1000) {
      return res.status(409).json({ message: "This event has already ended" });
    }

    const existing = await Registration.findOne({ event: eventId, user: req.user._id });
    if (existing && existing.status !== "cancelled") {
      return res.status(409).json({
        message: "You are already registered for this event",
        registration: existing
      });
    }

    const isFull =
      event.capacity > 0 && (event.registrationCount || 0) >= event.capacity;
    const status = isFull ? "waitlisted" : "confirmed";

    const payload = {
      event: event._id,
      club: event.club,
      user: req.user._id,
      fullName: req.body.fullName.trim(),
      email: req.body.email.trim(),
      phone: req.body.phone.trim(),
      rollNumber: req.body.rollNumber.trim(),
      department: req.body.department.trim(),
      year: String(req.body.year),
      teamName: req.body.teamName?.trim(),
      note: req.body.note?.trim(),
      status
    };

    let registration;
    if (existing) {
      Object.assign(existing, payload);
      registration = await existing.save();
    } else {
      try {
        registration = await Registration.create(payload);
      } catch (err) {
        if (err.code === 11000) {
          return res
            .status(409)
            .json({ message: "You are already registered for this event" });
        }
        throw err;
      }
    }

    if (status === "confirmed") {
      await Event.findByIdAndUpdate(eventId, { $inc: { registrationCount: 1 } });
    }

    return res.status(201).json({
      message:
        status === "waitlisted"
          ? "Event is full — you have been added to the waitlist"
          : "You're registered! See you there.",
      registration
    });
  } catch (err) {
    console.error("registerForEvent error:", err);
    return res.status(500).json({ message: "Failed to register for the event" });
  }
};

export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate({
        path: "event",
        select: "title date venue images eventType status",
        populate: { path: "club", select: "clubname image" }
      })
      .lean();

    res.status(200).json(registrations.filter((r) => r.event));
  } catch (err) {
    console.error("getMyRegistrations error:", err);
    res.status(500).json({ message: "Failed to load your registrations" });
  }
};

export const cancelRegistration = async (req, res) => {
  try {
    const { registrationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(registrationId)) {
      return res.status(400).json({ message: "Invalid registration ID" });
    }

    const registration = await Registration.findOne({
      _id: registrationId,
      user: req.user._id
    });

    if (!registration) {
      return res.status(404).json({ message: "Registration not found" });
    }

    if (registration.status === "cancelled") {
      return res.status(200).json({ message: "Registration already cancelled" });
    }

    const wasConfirmed = registration.status === "confirmed";
    registration.status = "cancelled";
    await registration.save();

    if (wasConfirmed) {
      await Event.findByIdAndUpdate(registration.event, {
        $inc: { registrationCount: -1 }
      });
    }

    res.status(200).json({ message: "Registration cancelled" });
  } catch (err) {
    console.error("cancelRegistration error:", err);
    res.status(500).json({ message: "Failed to cancel the registration" });
  }
};

/** Club admins: everyone signed up for one of their events. */
export const getEventRegistrations = async (req, res) => {
  try {
    const { eventId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: "Invalid event ID" });
    }

    const registrations = await Registration.find({
      event: eventId,
      status: { $ne: "cancelled" }
    })
      .sort({ createdAt: 1 })
      .populate("user", "fullName email profilePic")
      .lean();

    res.status(200).json({ total: registrations.length, registrations });
  } catch (err) {
    console.error("getEventRegistrations error:", err);
    res.status(500).json({ message: "Failed to load registrations" });
  }
};
