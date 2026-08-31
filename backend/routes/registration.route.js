import express from "express";
import {
  registerForEvent,
  getMyRegistrations,
  cancelRegistration,
  getEventRegistrations
} from "../controllers/registration.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { verifyClubEditAccess } from "../middlewares/clubadmin.middleware.js";

const router = express.Router();

router.get("/me", protectRoute, getMyRegistrations);
router.post("/events/:eventId", protectRoute, registerForEvent);
router.delete("/:registrationId", protectRoute, cancelRegistration);

// Club admins reviewing sign-ups for one of their events.
router.get(
  "/clubs/:clubId/events/:eventId",
  protectRoute,
  verifyClubEditAccess,
  getEventRegistrations
);

export default router;
