import express from "express";
import { ask, status, search } from "../controllers/rag.controller.js";
import { attachUser } from "../middlewares/attachUser.middleware.js";

const router = express.Router();

router.get("/status", status);
router.get("/search", search);
router.post("/ask", attachUser, ask);

export default router;
