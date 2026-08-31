import express from "express";
import { getFeed, getPostById, toggleLike } from "../controllers/post.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { attachUser } from "../middlewares/attachUser.middleware.js";

const router = express.Router();

router.get("/", attachUser, getFeed);
router.get("/:postId", attachUser, getPostById);
router.post("/:postId/like", protectRoute, toggleLike);

export default router;
