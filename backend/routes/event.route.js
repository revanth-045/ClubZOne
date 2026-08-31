import express from "express";
import { getEvents, getEventById } from "../controllers/event.controller.js";
import { attachUser } from "../middlewares/attachUser.middleware.js";

const router = express.Router();

router.get("/", attachUser, getEvents);
router.get("/:eventId", attachUser, getEventById);

export default router;
